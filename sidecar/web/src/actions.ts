// What the page does: sending, the queue, remarks, skills, files, the server's events and the keys.
import {lang, t} from "./i18n";
import {projectBase, api, uploadFile, type Chat, type Comment, type Effort, type Lane, type Message, type Seg, type ServerState, type Skill, type VariantSettings} from "./api";
import {canvasControl, showLayers} from "./canvas";
import * as ed from "./composer";
import {CATEGORIES, EXCLUSIVE, GROUPS, REMARKS, commentChip, layerChip, plural, remarkChip, short, skillChip} from "./lib/format";
import {selectedLayers, agentOf, answered, autoOn, get, pinned, running, set, setSync, skillOf, waiting, type MenuKind, type State} from "./store";
import {commandKey} from "./lib/keyboard";
import {agentEffortOptions, resolveModelForEffort, visibleModelGroups} from "./lib/models";
import {rememberSkills, skillCollection} from "./skillPrefs";
import {sourceEnabled} from "./lib/skillSources";
import {moveInSkillGrid} from "./lib/skillGrid";
import {matchesResourceKind} from "./lib/designResources";
import {indexedOrigin, matchesLibraryQuery} from "./lib/skillSearch";

// Notices that pass: at the top, under the bar, never over the input. An action (Вернуть, Повторить) keeps one longer.
type Tone = "info" | "ok" | "danger";
const TOAST_SVG: Record<Tone, string> = {
  ok: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17.5 19 7"/></svg>',
  danger: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  info: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4m0-3h.01"/></svg>',
};
export function toast(text: string, {tone = "info", action}: {tone?: Tone; action?: [string, () => void]} = {}) {
  let box = document.getElementById("toasts");
  if (!box) { box = Object.assign(document.createElement("div"), {id: "toasts"}); document.body.append(box); }
  const t = Object.assign(document.createElement("div"), {className: `toast ${tone}`, role: "status"});
  const ico = Object.assign(document.createElement("span"), {className: "toast-ico"});
  ico.setAttribute("aria-hidden", "true");
  ico.innerHTML = TOAST_SVG[tone];
  t.append(ico, Object.assign(document.createElement("span"), {className: "grow", textContent: text}));
  if (action) {
    const b = Object.assign(document.createElement("button"), {textContent: action[0]});
    b.onclick = () => { t.remove(); action[1](); };
    t.append(b);
  }
  box.style.top = (document.getElementById("banner")?.getBoundingClientRect().bottom || 52) + 6 + "px";  // under the bar and its banner
  box.append(t);
  setTimeout(() => t.remove(), action ? 6000 : 4000);
}
const fail = (err: unknown) => toast((err as Error).message, {tone: "danger"});

export function openMenu(kind: MenuKind) { set({menu: kind, slash: null, mention: null}); }
export function closeMenu() { set({menu: null, slash: null, mention: null}); }

const lastModels: Record<string, string> = {};
export function chooseModel(agent: string, model?: string, source: "pick" | "external" = "external") {
  const s = get();
  if (s.S.settings.agent && s.S.settings.model) lastModels[s.S.settings.agent] = s.S.settings.model;
  if (model) lastModels[agent] = model;
  set({S: {...s.S, settings: {...s.S.settings, agent, model}}, modelPickSource: source});
}
export function cycleAgent(direction: number) {
  const {agents, settings} = get().S;
  const available = agents.filter((a) => a.ok);
  if (available.length < 2) return false;
  const at = available.findIndex((a) => a.id === settings.agent);
  const start = at < 0 && direction < 0 ? 0 : at;
  for (let step = 1; step <= available.length; step++) {
    const index = (start + direction * step + available.length) % available.length;
    const agent = available[index];
    if (agent.id === settings.agent) return false;
    const models = visibleModelGroups(agent, settings.hiddenModels).flatMap((group) => group.models);
    if (!models.length && agent.models.length) continue;
    const model = models.find((m) => m.id === lastModels[agent.id]) || models[0];
    chooseModel(agent.id, model?.id, "external");
    return true;
  }
  return false;
}

export function chooseEffort(level: Effort | "") {
  const s = get();
  const a = agentOf(s.S.settings.agent, s) || s.S.agents[0];
  const opts = agentEffortOptions(a, s.S.settings.model);
  if (opts.mode === "variant" && opts.group && a && level) {
    const resolved = resolveModelForEffort(opts.group, level);
    chooseModel(a.id, resolved.id, "pick");
  } else {
    set({S: {...s.S, settings: {...s.S.settings, effort: level}}});
    // Saving a flag must not replace the model picked locally since the last send.
    void api("/api/settings", {effort: level}).catch(fail);
  }
}

// ---- sending; while the agent works, a message waits in the chat's queue ----

let draftEpoch = 0;  // uploads that finish after the draft was sent or dropped don't come back into it
export function modelForSend(s: State, effortOverride?: Effort) {
  const a = agentOf(s.S.settings.agent, s);
  const opts = agentEffortOptions(a, s.S.settings.model);
  let model = s.S.settings.model;
  let effort: Effort | undefined = effortOverride;
  if (opts.mode === "variant" && opts.group) {
    if (effortOverride) model = resolveModelForEffort(opts.group, effortOverride).id;
  } else if (!effort && s.S.settings.effort) {
    effort = s.S.settings.effort;
  }
  return {agent: s.S.settings.agent, model, ...(effort && s.times === 1 ? {effort} : {})};
}

const sendBody = (segs: Seg[], effortOverride?: Effort) => {
  const s = get();
  const layers = segs.filter((x) => x.kind === "layer").length;
  return {chat: s.chat?.id, segments: segs, ...modelForSend(s, effortOverride),
          ...(projectBase && s.canvasPage ? {page: s.canvasPage} : {}),
          ...(s.times > 1 ? {variants: s.times} : {}),
          ...(s.draftMode ? {draft: true} : {}),
          ...(s.parallelMode && s.times === 1 && layers >= 2 ? {parallel: true} : {}),
          ...(s.chat ? {} : {skills: pinned(), autoSkills: s.draftAuto})};
};
const sent = (chat: Chat) => set((s) => ({
  chat, draftSkills: null, draftAuto: true, times: 1, draftMode: false, parallelMode: false,
  ...(s.canvasOpen && s.workspaceMode === "dock" ? {dockPeek: true} : {}),
}));  // ×N, draft and parallel are per-message
export function clearDraft() { draftEpoch++; set({uploads: 0, failed: []}); ed.clearEditor(); }
export async function send(effort?: Effort) {
  if (get().uploads) return toast(t("Дождись загрузки файлов"));
  const segs = ed.segments();
  if (!segs.length) return;
  const lane = get().target;
  if (lane) {  // VF: into one variant's lane — beside the run's other lanes, so never queued
    try { set({chat: await laneAct({run: lane.run, n: lane.n, kind: "more", segments: segs}), target: null}); clearDraft(); } catch (err) { fail(err); }
    return;
  }
  if (running()) {
    const id = get().chat!.id;
    set((s) => ({queued: {...s.queued, [id]: [...(s.queued[id] || []), segs]}}));
    rememberSkills(segs.filter((s) => s.kind === "skill" && s.name).map((s) => s.name!));
    return clearDraft();
  }
  set({lastEffort: effort || "quick"});
  try { sent(await requestChat("/api/send", sendBody(segs, effort))); rememberSkills(segs.filter((s) => s.kind === "skill" && s.name).map((s) => s.name!)); clearDraft(); } catch (err) { fail(err); }
}
export const stop = () => { set({escArmed: false}); return api("/api/stop", {chat: get().chat!.id}).catch(fail); };
// a broken turn goes on in the same chat: the agent keeps what it did
export const continueTurn = () => {
  const chat = get().chat;
  if (chat?.saveFirstDesign && !chat.session && chat.messages[0]?.segments) {
    return handoff(chat.messages[0].segments, true);
  }
  return handoff([{kind: "text", text: t("Продолжи с того места, где остановился: не повторяй сделанное")}], !!chat?.saveFirstDesign);
};
export const polishDraft = () => handoff([{kind: "text", text: t("Набросок утверждён. Доработай до чистовика: добавь детали, компоненты и состояния, проверь lint_frame и сделай финальный screenshot.")}]);
export function spreadDraft() {
  ed.clearEditor();
  ed.insertText(t("Набросок утверждён. Перенеси этот стиль и структуру на остальные экраны: "));
  ed.editor().focus();
}
export const unqueue = (k: number) => set((s) => ({queued: {...s.queued, [s.chat!.id]: s.queued[s.chat!.id].filter((_, i) => i !== k)}}));
let flushing = false;
export async function flushQueue() {  // the next queued message once no agent works in this file
  const s = get();
  if (flushing || s.S.running.some((r) => r.file === s.S.doc.path || r.chat === s.chat?.id)) return;
  const id = Object.keys(s.queued).find((k) => s.queued[k].length && s.S.chats.some((c) => c.id === k));
  if (!id) return;
  flushing = true;
  const [segs, ...rest] = s.queued[id];
  set((st) => ({queued: {...st.queued, [id]: rest}}));
  try {
    const c = await requestChat("/api/send", {chat: id, segments: segs, agent: s.S.settings.agent, model: s.S.settings.model});
    if (get().chat?.id === id) set({chat: c});
  } catch (err) { set((st) => ({queued: {...st.queued, [id]: [segs, ...(st.queued[id] || [])]}})); fail(err); }
  finally { flushing = false; }
}
export function newChat() {
  chatNavigation++;
  if (projectBase) localStorage.removeItem(projectBase + "/chat");
  setSync({chat: null, view: "chat", start: {pick: 0, off: false}, draftSkills: null, draftAuto: true, menu: null, slash: null, mention: null, target: null, draftMode: false, parallelMode: false});
  clearDraft(); ed.editor().focus();
}
// A chat whose context grew big goes on in a new one: its last answer, which says what was done, opens the draft.
export function freshChat(msg: Message) {
  const title = get().chat?.title || t("чата");
  const said = (msg.parts || []).filter((p) => p.kind === "text").map((p) => (p as {text: string}).text).join("\n").trim();
  newChat();
  ed.insertText(t("Продолжаем «{0}». Что сделано в прошлом чате:\n{1}\n\nДальше: ", {0: short(title, 60), 1: short(said, 2000)}));
}
type ChatUpdate = {type: "chat"; chat: Chat} | {
  type: "chat-patch"; id: string; seq: number; length: number; rows: [number, Message][];
  appended?: number; meta?: Omit<Chat, "messages">; session?: string;
};
function updateChat(chat: Chat, event: ChatUpdate): Chat | null {
  if (event.type === "chat") return event.chat;
  if (event.seq <= (chat.streamSeq ?? 0)) return chat;
  const appended = event.appended ?? 0, kept = event.length - appended;
  if (event.seq !== (chat.streamSeq ?? 0) + 1 || kept < 0 || kept > chat.messages.length ||
      (!appended && kept !== chat.messages.length)) return null;
  const messages = chat.messages.slice(chat.messages.length - kept);
  for (const [index, message] of event.rows) {
    if (index < 0 || index >= event.length || index > messages.length) return null;
    messages[index] = message;
  }
  if (messages.length !== event.length) return null;
  return {...chat, ...event.meta, messages, session: event.session, streamSeq: event.seq};
}

const pendingChatRequests = new Set<(update: ChatUpdate) => void>();

// SSE and HTTP use separate connections. Replay events that arrived while a snapshot was in flight.
export async function requestChat(path: string, body?: unknown): Promise<Chat> {
  const updates: ChatUpdate[] = [];
  let overflow = false;
  const capture = (event: ChatUpdate) => {
    if (updates.length < 64) updates.push(event);
    else overflow = true; // a slow request recovers from a fresh snapshot
  };
  pendingChatRequests.add(capture);
  try {
    let chat = await api<Chat>(path, body);
    while (true) {
      let gap = overflow;
      for (const event of updates) {
        const id = event.type === "chat" ? event.chat.id : event.id;
        if (id !== chat.id || (event.type === "chat" && (event.chat.streamSeq ?? 0) < (chat.streamSeq ?? 0))) continue;
        const next = updateChat(chat, event);
        if (!next) { gap = true; break; }
        chat = next;
      }
      if (!gap) return chat;
      updates.length = 0;
      overflow = false;
      chat = await api<Chat>("/api/chat?id=" + encodeURIComponent(chat.id));
    }
  } finally { pendingChatRequests.delete(capture); }
}

let chatNavigation = 0;
export async function openChat(id: string) {
  const navigation = ++chatNavigation;
  try {
    const chat = await requestChat("/api/chat?id=" + encodeURIComponent(id));
    if (navigation !== chatNavigation) return;
    setSync({chat, view: "chat", menu: null, target: null});
    ed.editor().focus();
  } catch (err) { if (navigation === chatNavigation) fail(err); }
}
// Deleting waits while «Вернуть» is on screen; only then does the server forget the chat.
export function deleteChat(id: string) {
  const s = get(), title = s.S.chats.find((c) => c.id === id)?.title || t("Чат"), wasOpen = s.chat?.id === id;
  set((st) => ({gone: [...st.gone, id], chat: wasOpen ? null : st.chat, menu: null}));
  const timer = setTimeout(() => api("/api/delete", {chat: id}).catch(fail).finally(() => set((st) => ({gone: st.gone.filter((x) => x !== id)}))), 6000);
  toast(t("Чат «{0}» удалён", {0: short(title, 32)}), {action: [t("Вернуть"), () => {
    clearTimeout(timer);
    set((st) => ({gone: st.gone.filter((x) => x !== id)}));
    if (wasOpen) openChat(id);
  }]});
}
export async function renameChat(id: string, title: string) {
  if (!title.trim()) return;
  try {
    const c: Chat = await requestChat("/api/rename", {chat: id, title: title.trim()});
    set((s) => ({S: {...s.S, chats: s.S.chats.map((x) => x.id === id ? {...x, title: c.title} : x)}, chat: s.chat?.id === id ? c : s.chat}));
  } catch (err) { fail(err); }
}
export async function copyChat(id: string) {  // the conversation as Markdown: what was asked, what the agent said
  try {
    const c: Chat = await api("/api/chat?id=" + id);
    const said = (m: Chat["messages"][number]) => m.role === "user"
      ? (m.segments || [{kind: "text", text: m.text}]).map((x) => x.kind === "text" ? x.text : x.label ? `[${x.label}]` : "").join("")
      : (m.parts || []).filter((x) => x.kind === "text").map((x) => x.text).join("\n\n");
    const md = `# ${c.title}\n\n` + c.messages.map((m) => `**${m.role === "user" ? t("Вы") : t("Агент")}:** ${said(m)}`).join("\n\n") + "\n";
    await navigator.clipboard.writeText(md);
    toast(t("Чат скопирован как Markdown"), {tone: "ok"});
  } catch (err) { fail(err); }
}

// The designer's message, to send again (to another model, say): pasted into the input it keeps its chips, pictures
// and files; anywhere else it is text, a layer as @name and a skill as /name.
export function copyMessage(segs: Seg[]) {
  const plain = segs.map((x) => x.kind === "text" ? x.text : x.kind === "layer" ? `@${x.label}` : x.kind === "skill" ? `/${x.label}`
    : x.kind === "image" || x.kind === "file" ? "" : `[${x.label}]`).join("").trim();
  const put = (e: ClipboardEvent) => { e.preventDefault(); e.clipboardData!.setData("text/plain", plain); e.clipboardData!.setData(ed.CLIP, JSON.stringify(segs)); };
  document.addEventListener("copy", put);
  const ok = document.execCommand("copy");  // the copy event is the only way to put a type of our own on the clipboard
  document.removeEventListener("copy", put);
  if (ok) toast(t("Сообщение скопировано"), {tone: "ok"});
  else navigator.clipboard.writeText(plain).then(() => toast(t("Скопирован текст сообщения"), {tone: "ok"}), fail);
}

// ---- an empty chat: three ways to start, or anything else in the input ----

export function startChoices(s = get()) {
  const open = s.R.list.filter((r) => r.status === "open").length + s.R.comments.filter((c) => !c.answered).length;
  const w = waiting(s).length + answered(s).length;
  const sel = selectedLayers(s).filter((n) => !n.more);
  return [
    {title: t("Пройти по замечаниям"), desc: open || w ? t("{open} открыто · {w} ждёт ответа", {open, w}) : t("Открытых замечаний нет — агент проверит файл"),
     segs: (): Seg[] => [REMARKS, {kind: "text", text: t(" Поправь макет по открытым замечаниям")}]},
    {title: t("Дизайн-ревью"), desc: sel.length ? t("Выделено: {0}{1}", {0: short(sel[0].name, 28), 1: sel.length > 1 ? ` +${sel.length - 1}` : ""}) : t("Весь файл — предложения придут в замечания"),
     segs: () => reviewSegs(sel)},
    {title: t("Привести к токенам"), desc: t("Цвета и тексты — к переменным и стилям файла"),
     segs: (): Seg[] => [{kind: "text", text: t("Приведи цвета и тексты к переменным и стилям файла ")}, ...sel.map(layerChip)]},
  ];
}
export const startShown = (s = get()) => s.view === "chat" && !s.settingsOpen && !s.library && !s.start.off && !s.chat?.messages?.length && !ed.filled();
export async function startPicked(k = get().start.pick) {
  const c = startChoices()[k];
  if (!c) return;
  try { sent(await requestChat("/api/send", sendBody(c.segs().filter((x) => x.kind !== "text" || x.text!.trim())))); set({start: {pick: 0, off: false}}); }
  catch (err) { fail(err); }
}

// ---- remarks ----

let lastRemarksJson = "";
export async function loadRemarks() {
  const s = get();
  if (!s.S.doc.name || s.S.stale) return;
  try {
    const got = await api("/api/remarks");
    const list = got.remarks || [], comments = got.comments || [];
    const digest = JSON.stringify([list, comments]);
    if (digest === lastRemarksJson && !get().R.error) return;
    lastRemarksJson = digest;
    set((st) => ({R: {...st.R, list, comments, error: null}}));
  }
  catch (err) { lastRemarksJson = ""; set((st) => ({R: {...st.R, error: (err as Error).message}})); }
}
export function act(num: number, action: string, text?: string) {
  const s = get();
  const layer = s.R.list.find(r => r.num === num)?.layer;
  if (s.canvasOpen && action === "go" && layer) return showLayers([layer]);
  return api("/api/remark", {num, action, text, ...(s.canvasOpen && action === "add" ? {ids: selectedLayers(s).map(l => l.id)} : {})}).catch(fail);
}
export function actComment(id: number, action: string, text?: string) {
  if (projectBase && get().canvasOpen) {
    const fc = canvasControl();
    if (!fc) return Promise.resolve(fail(new Error(t("Холст не подключён"))));
    const command = {go: "comment.open", resolve: "comment.resolve", reply: "comment.reply"}[action];
    if (command) return fc.execute(command, {id, ...(text ? {text} : {})}).then(() => loadRemarks()).catch(fail);
  }
  return api("/api/comment", {id, action, text}).catch(fail);
}
export const fixComment = (c: Comment) => handoff([commentChip(c), {kind: "text", text: t(" Поправь по этому комментарию")}]);
export function showRemarks() { set({view: "remarks", menu: null}); loadRemarks(); }
export async function handoff(segs: Seg[] = [REMARKS, {kind: "text", text: t(" Поправь макет по открытым замечаниям")}], draft = false) {  // to the agent, in the current chat of this file or a new one
  try { sent(await requestChat("/api/send", {...sendBody(segs), ...(draft && {draft})})); set({view: "chat"}); } catch (err) { fail(err); }
}
// A design review: the agent looks, leaves suggestions (propose) and changes nothing; the designer answers them in the
// Remarks tab, then «Продолжить» hands the approved ones back.
export const REVIEW_SKILL = "review";
export function reviewSegs(sel = selectedLayers().filter((n) => !n.more)): Seg[] {
  const skill = skillOf(REVIEW_SKILL);
  return [...(skill ? [skillChip(skill)] : []),
    {kind: "text", text: sel.length ? t(" Сделай дизайн-ревью: ") : t(" Сделай дизайн-ревью всех макетов файла")}, ...sel.map(layerChip)];
}
export const startReview = () => handoff(reviewSegs());
// a review's suggestions by what the designer did with them: approved (to do, or done), declined, unanswered
export function reviewState(nums: number[], s = get()) {
  const of = nums.map((n) => s.R.list.find((r) => r.num === n)).filter((r): r is NonNullable<typeof r> => !!r);
  const st = (...k: string[]) => of.filter((r) => k.includes(r.status));
  return {all: of.length, todo: st("open"), agreed: st("open", "question", "review", "done").length, declined: st("rejected").length, pending: st("proposal").length};
}
export function continueReview(nums: number[]) {
  const {todo} = reviewState(nums);
  if (!todo.length) return;
  handoff([{kind: "remarks", nums: todo.map((r) => r.num), label: t("Согласованное · {n}", {n: todo.length}), icon: "alert",
    title: todo.map((r) => `#${r.num} ${r.text}`).join("\n")}, {kind: "text", text: t(" Сделай согласованное; мои ответы — в репликах")}]);
}
export const fixRemark = (n: number) => { const r = get().R.list.find((x) => x.num === n); if (r) handoff([remarkChip(r), {kind: "text", text: t(" Поправь это замечание")}]); };
export function askRemark(n: number) {  // the remark into the input, for a question of one's own
  const r = get().R.list.find((x) => x.num === n);
  if (!r) return;
  setSync({view: "chat"});
  ed.insertChips([remarkChip(r)]);
}
export function remarkOrder(s = get()) {
  const by = (st: string[]) => s.R.list.filter((r) => st.includes(r.status));
  const groups = ([["proposal", t("Предложения агента"), by(["proposal"])], ["open", t("Открыто"), by(["open"])], ["question", t("Ждёт вашего ответа"), by(["question"])],
    ["review", t("Проверь"), by(["review"])]] as const)
    .filter(([k, , list]) => list.length && (s.R.filter === "all" || s.R.filter === k));
  return {groups, order: groups.flatMap(([, , list]) => list), closed: by(["done", "rejected"]), by};
}
const typing = () => document.activeElement?.tagName === "INPUT" && document.activeElement.closest("#remarks");
function remarkKeys(e: KeyboardEvent) {  // ↑ ↓ move; 1–9 picks an option; Enter fixes, answers, accepts or approves the selected one; A accepts; Y / N take or decline a suggestion
  const {order} = remarkOrder(), R = get().R;
  if (!order.length || typing() || e.ctrlKey || e.altKey || e.metaKey) return;
  const active = Math.min(R.active, order.length - 1), r = order[active];
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    set({R: {...R, active: (active + (e.key === "ArrowDown" ? 1 : order.length - 1)) % order.length}});
    requestAnimationFrame(() => document.querySelector("#remarks .rcard")?.scrollIntoView({block: "nearest"}));
  } else if (r?.status === "question" && /^[1-9]$/.test(e.key) && r.options[+e.key - 1]) act(r.num, "answer", r.options[+e.key - 1]);
  else if (r?.status === "review" && (e.key === "Enter" || e.key.toLowerCase() === "a" || e.key.toLowerCase() === "ф")) act(r.num, "accept");
  else if (r?.status === "review" && (e.key.toLowerCase() === "r" || e.key.toLowerCase() === "к")) set({R: {...R, reopen: r.num}});
  else if (r?.status === "open" && e.key === "Enter") fixRemark(r.num);
  else if (r?.status === "proposal" && (e.key === "Enter" || e.key.toLowerCase() === "y" || e.key.toLowerCase() === "н")) act(r.num, "approve");
  else if (r?.status === "proposal" && (e.key.toLowerCase() === "n" || e.key.toLowerCase() === "т")) act(r.num, "decline");
  else return;
  e.preventDefault();
}

// ---- skills: / attaches some to a message, the chat pins some for every message ----

export const withSkill = (names: string[], s: Skill) => [...names.filter((n) => n !== s.name && !(EXCLUSIVE.has(s.group) && skillOf(n)?.group === s.group)), s.name];
export async function setPinned(names?: string[], auto?: boolean) {
  const added = (names || []).filter((n) => !pinned().includes(n));
  const chat = get().chat;
  if (chat) set({chat: await requestChat("/api/skills", {chat: chat.id, skills: names, auto})});
  else set((s) => ({draftSkills: names ?? s.draftSkills, draftAuto: auto ?? s.draftAuto}));
  rememberSkills(added);
}
export function togglePin(s: Skill) {
  const now = pinned();
  return setPinned(now.includes(s.name) ? now.filter((n) => n !== s.name) : withSkill(now, s));
}
export function addSkillToMessage(skill: Skill) {
  setSync({library: null, settingsOpen: false, menu: null, mention: null, slash: null});
  if (!ed.inMessage().includes(skill.name)) {
    if (EXCLUSIVE.has(skill.group)) {
      ed.inMessage().filter((name) => skillOf(name)?.group === skill.group).forEach(ed.dropSkillChip);
    }
    ed.insertChips([skillChip(skill)]);
    rememberSkills([skill.name]);
  }
  ed.focusEditor();
}
export const toggleAuto = () => setPinned(undefined, !autoOn()).catch(fail);
export async function saveDefaults() {
  try { const r = await api("/api/skill-defaults", {skills: pinned()}); set((s) => ({S: {...s.S, skillDefaults: r.skillDefaults}})); } catch (err) { fail(err); }
}
export function openPinSkills() { const sources = get().slashSources, category = ed.slashCategory(undefined, sources); set({menu: "slash", mention: null, slash: {mode: "pin", q: "", i: 0, category, sources, open: new Set(), items: ed.slashItems("", new Set(), category, sources)}}); }
export function pinSlash() {
  const slash = get().slash, s = slash?.items[slash.i];
  if (!slash || !s) return;
  if (slash.mode === "message") ed.dropSkillChip(s.name);
  togglePin(s).then(() => {
    const cur = get().slash;
    if (!cur) return;
    if (cur.mode === "pin") set({slash: {...cur, items: ed.slashItems(cur.q, cur.open, cur.category, cur.sources)}}); else ed.updateSlash();
  }).catch(fail);
}
export function slashKeys(e: {key: string; shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean; nativeEvent?: {isComposing?: boolean}; preventDefault(): void; stopPropagation(): void}) {  // Tab changes type; ↑ ↓ move; Space ticks; Ctrl/Command+Enter pins; Enter done
  let slash = get().slash!, n = slash.items.length;
  if (e.nativeEvent?.isComposing) return false;
  if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    const button = document.querySelector<HTMLButtonElement>('[data-source-trigger="slash"]');
    if (!button) return false;
    e.preventDefault();
    button.click();
    return true;
  }
  if (e.key === "Enter" && commandKey({ctrlKey: !!e.ctrlKey, metaKey: !!e.metaKey}) && !e.altKey && !e.shiftKey) {
    e.preventDefault(); if (n) pinSlash(); return true;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  if (e.key === "Tab") {
    const types = ed.slashCategories(slash.sources), i = types.findIndex((c) => c.id === (slash.category || "all"));
    if (types.length < 2) return false;
    e.preventDefault();
    ed.filterSlash(types[(i + (e.shiftKey ? -1 : 1) + types.length) % types.length].id);
    return true;
  }
  if (get().slashView === "grid" && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key) && n) {
    e.preventDefault();
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      set({slash: {...slash, i: (slash.i + (e.key === "ArrowRight" ? 1 : -1) + n) % n}});
      return true;
    }
    const cards = [...document.querySelectorAll<HTMLElement>('.menu[data-kind="slash"] [data-k]')];
    const local = cards.findIndex((c) => Number(c.dataset.k) === slash.i);
    if (local >= 0 && cards.length === n) {
      const i = moveInSkillGrid(cards.map((c) => c.getBoundingClientRect()), local, e.key);
      set({slash: {...slash, i}});
      return true;
    }
    // Virtualized grid (>60 cards): measure columns from rendered cards and step cleanly by visual row.
    const nextLocal = local >= 0 ? moveInSkillGrid(cards.map((c) => c.getBoundingClientRect()), local, e.key) : -1;
    const targetK = nextLocal >= 0 ? Number(cards[nextLocal]?.dataset.k) : NaN;
    const isWrapEdge = local >= 0 && ((e.key === "ArrowDown" && targetK < slash.i) || (e.key === "ArrowUp" && targetK > slash.i));
    let next = Number.isFinite(targetK) && !isWrapEdge ? targetK : slash.i + (e.key === "ArrowDown" ? 1 : -1);
    if (isWrapEdge) {
      const firstTop = cards[0] ? Math.round(cards[0].getBoundingClientRect().top) : 0;
      const cols = Math.max(1, cards.filter((c) => Math.abs(c.getBoundingClientRect().top - firstTop) < 4).length);
      next = (slash.i + (e.key === "ArrowDown" ? cols : -cols) + n) % n;
    }
    set({slash: {...slash, i: Math.max(0, Math.min(n - 1, next))}});
    return true;
  }
  if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n) {
    e.preventDefault();
    const current = slash.items[slash.i];
    if (e.key === "ArrowDown" && current && slash.items.more?.[current.group]
      && slash.items.slice(0, slash.i + 1).filter((s) => s.group === current.group).length >= 5) {
      ed.expandSlash(current.group); slash = get().slash!; n = slash.items.length;
    }
    set({slash: {...slash, i: (slash.i + (e.key === "ArrowDown" ? 1 : n - 1)) % n}});
    return true;
  }
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); ed.escapeSlash(); return true; }
  if (slash.mode === "pin") {
    if (e.key === "Enter" && n) { e.preventDefault(); pinSlash(); }
    return e.key === "Enter";
  }
  if (e.key === " " && n) { e.preventDefault(); ed.toggleSlash(); return true; }
  if (e.key === "Enter") {
    e.preventDefault();
    if (!slash.touched && n) ed.toggleSlash();
    ed.closeSlash(true);
    return true;
  }
  return false;
}

// ---- the skill library ----

let skillRequest = 0;
export function openLibrary() {
  const slash = get().slash, category = slash?.category, sources = slash?.sources === undefined ? get().slashSources : slash.sources;
  if (get().slash?.mode === "message") ed.closeSlash(true);
  set({menu: null, slash: null, mention: null, library: {screen: "catalog", q: "", group: "all", sources, collection: category === "recent" || category === "favorites" ? category : "all", category: category && CATEGORIES[category] ? category : "all", resourceKind: slash?.resourceKind, detail: null}});
}
export function libraryBack() {
  const lib = get().library!;
  if (lib.screen !== "catalog") { skillRequest++; set({library: {...lib, screen: "catalog", detail: null}}); }
  else { setSync({library: null}); if (!get().settingsOpen) ed.editor().focus(); }
}
export function librarySkills(s = get()) {
  const lib = s.library!, q = lib.q.toLowerCase().trim(), catalog = s.S.skills || [];
  const matching = skillCollection(catalog, lib.collection).filter((k) => (lib.group === "all" || k.group === lib.group)
    && sourceEnabled(lib.sources ?? null, indexedOrigin(k, catalog))
    && matchesResourceKind(k, lib.category, lib.resourceKind)
    && (!lib.category || lib.category === "all" || k.category === lib.category)
    && matchesLibraryQuery(k, q, catalog));
  if (lib.collection === "recent") return matching;
  const buckets = new Map<string, Skill[]>();
  for (const g of Object.keys(GROUPS)) buckets.set(g, []);
  for (const k of matching) buckets.get(k.group)?.push(k);
  const out: Skill[] = [];
  for (const list of buckets.values()) if (list.length) out.push(...list);
  return out;
}
function stepSkill(delta: number) {
  const list = librarySkills(), index = list.findIndex((s) => s.name === get().library!.name);
  if (index >= 0 && list[index + delta]) openSkill(list[index + delta].name);
}
export async function openSkill(name: string) {
  const seq = ++skillRequest;
  set((s) => ({library: {...s.library!, screen: "card", name, detail: null, error: null}}));
  try {
    const detail = await api("/api/skill?name=" + encodeURIComponent(name));
    const lib = get().library;
    if (lib?.screen === "card" && lib.name === name && seq === skillRequest) set({library: {...lib, detail}});
  } catch (err) { const lib = get().library; if (lib && seq === skillRequest) set({library: {...lib, error: (err as Error).message}}); }
}
export async function changeSkillMode(name: string, mode: string) {
  try { const r = await api("/api/skill-mode", {name, mode}); set((s) => ({S: {...s.S, skills: r.skills}})); } catch (err) { fail(err); }
}
export async function importSkill(folder: string) {
  const r = await api("/api/skill-import", {folder});
  set((s) => ({S: {...s.S, skills: r.skills}, library: {...s.library!, group: "all", q: ""}}));
  openSkill(r.name);
}

// ---- files: any file of any size; pictures show as thumbnails, the rest as tiles ----

export async function addFile(file: File) {
  const epoch = draftEpoch, image = file.type.startsWith("image/");
  set((s) => ({uploads: s.uploads + 1}));
  try {
    const up = await uploadFile(file);
    if (epoch !== draftEpoch) return;
    if (image) {
      const used = [...(get().chat?.messages || []).flatMap((m) => m.segments || []), ...ed.segments()].filter((s) => s.kind === "image");
      const n = Math.max(0, ...used.map((s, i) => +(s.label?.match(/\d+$/)?.[0] || i + 1))) + 1;
      ed.insertChips([{kind: "image", path: up.path, label: t("Картинка {n}", {n}), icon: "image", title: file.name || t("Вставленная картинка")}]);
    } else ed.insertChips([{kind: "file", path: up.path, label: file.name || t("файл"), size: up.size ?? file.size, icon: "attach", title: file.name}]);
  } catch (err) {
    if (epoch === draftEpoch) { set((s) => ({failed: [...s.failed, {file, error: (err as Error).message || t("Связь оборвалась")}]})); fail(err); }
  } finally { if (epoch === draftEpoch) set((s) => ({uploads: Math.max(0, s.uploads - 1)})); }
}
export function addFiles(dt: {files?: FileList | File[] | null} | null) {
  const files = [...(dt?.files || [])];
  if (!files.length) return false;
  const epoch = draftEpoch;
  files.reduce((p, f) => p.then(() => { if (epoch === draftEpoch) return addFile(f); }), Promise.resolve());
  return true;
}
export function retryUpload(k: number) { const f = get().failed[k]; set((s) => ({failed: s.failed.filter((_, i) => i !== k)})); addFile(f.file); }
export function pickFiles() {
  const f = Object.assign(document.createElement("input"), {type: "file", multiple: true});
  f.onchange = () => addFiles(f);
  f.click();
}
export const openViewer = (pics: Seg[], index: number) => set({menu: null, slash: null, mention: null, gallery: {pics, index}});

// ---- the plus menu's tasks ----

export function insertTask(a: "vars" | "design") {
  if (a === "vars") { ed.focusAtCaret(); ed.insertText(t("Сделай 2–3 варианта по variations.md: другой визуальный язык, те же сценарии и состояния. Что поменять: ")); return; }
  clearDraft(); ed.editor().focus();
  ed.insertText(get().S.designMd?.exists
    ? t("Обнови DESIGN.md по product-context.md: что изменилось в продукте и макете. ")
    : t("Составь DESIGN.md для этого проекта по product-context.md: посмотри макет и файлы проекта, неизвестное отметь TODO с вопросом."));
}
export function insertMention() { ed.focusAtCaret(); ed.insertText(" @"); ed.updateMention(); }
// ×N: the orchestrator and the lanes are kept for every chat; a lane left unset draws with the orchestrator's agent
// ---- variants after the run (VF–VI): a lane goes on or runs again, one is taken, the run compared again ----

export const laneAct = (body: {run: string; n: number; kind: "more" | "retry" | "spread" | "adapt"; segments?: Seg[]; agent?: string; model?: string}) =>
  requestChat("/api/lane", {chat: get().chat!.id, ...body});
export async function runAct(path: "/api/lane" | "/api/pick" | "/api/compare", body: Record<string, unknown>, done?: string) {
  try { set({chat: await requestChat(path, {chat: get().chat!.id, ...body})}); if (done) toast(done); } catch (err) { fail(err); }
}
export function aimAt(t: State["target"]) {  // «Доработать»: the next message goes into this lane
  set({target: t, menu: null});
  ed.editor().focus();
}
export function mixDraft(lanes: {n: number; title: string}[]) {  // «Смешать…»: the orchestrator gets what to take from where
  ed.clearEditor();
  ed.insertText(t("Смешай варианты в новой рамке: {0}", {0: lanes.map((l) => t("из {n} «{title}» — …", {n: l.n, title: l.title})).join("; ")}));
  set({target: null});
  ed.editor().focus();
}
export function savePreset() {  // the lanes as they are now, named after who draws them
  const s = get(), v = s.S.settings.variants || {}, n = s.times;
  const orch = v.orchestrator || {agent: s.S.settings.agent || "claude", model: s.S.settings.model || ""};
  const lanes = Array.from({length: n}, (_, i) => v.lanes?.[i] || null);
  const who = [...new Set(lanes.map((l) => agentOf((l || orch).agent, s)?.name.split(" ")[0] || (l || orch).agent))];
  const name = `${who.join(" + ")} ×${n}`;
  const presets = [...(v.presets || []).filter((p) => p.name !== name), {name, count: n, orchestrator: v.orchestrator || null, lanes, axis: v.axis}];
  return saveVariants({presets: presets.slice(-10)});
}
export function applyPreset(name: string) {
  const s = get(), p = (s.S.settings.variants?.presets || []).find((x) => x.name === name);
  if (!p) return;
  set({times: p.count});
  return saveVariants({orchestrator: p.orchestrator, lanes: p.lanes, axis: p.axis});
}
export const dropPreset = (name: string) => saveVariants({presets: (get().S.settings.variants?.presets || []).filter((p) => p.name !== name)});
export function saveVariants(patch: Partial<VariantSettings>) {
  const v = get().S.settings.variants || {};
  return saveSettings({variants: {...v, ...patch}});
}
export function setLane(i: number, lane: Lane | null) {
  const lanes = [...(get().S.settings.variants?.lanes || [])];
  while (lanes.length <= i) lanes.push(null);
  lanes[i] = lane;
  return saveVariants({lanes});
}
export async function saveSettings(patch: Record<string, unknown>) {
  try { const r = await api("/api/settings", patch); set((s) => ({S: {...s.S, settings: {...s.S.settings, ...r}}})); } catch (err) { fail(err); }
}
let modelVisibilitySave = Promise.resolve();
export function saveModelVisibility(agent: string, models: string | string[], visible: boolean) {
  const selection = typeof models === "string" ? {key: models} : {keys: models};
  modelVisibilitySave = modelVisibilitySave.then(() => saveSettings({modelVisibility: {agent, ...selection, visible}}));
  return modelVisibilitySave;
}

// ---- skills catalog fetched separately from SSE state (cached by ETag + gzip) ----

let skillsVersionLoaded: string | undefined;
let skillsFetchSeq = 0;

export async function loadSkills(version?: string) {
  if (version && version === skillsVersionLoaded && get().S.skills) return;
  const seq = ++skillsFetchSeq;
  try {
    const list = await api<Skill[]>("/api/skills");
    if (seq !== skillsFetchSeq || !Array.isArray(list)) return;
    skillsVersionLoaded = version ?? get().S.skillsVersion;
    set((st) => ({S: {...st.S, skills: list}}));
    if (get().slash) {
      const cur = get().slash!;
      set({slash: {...cur, items: ed.slashItems(cur.q, cur.open, cur.category, cur.sources, cur.resourceKind)}});
    }
  } catch { /* retry on next skillsVersion change or reconnect */ }
}

// ---- the server's events ----

// The server's state, from an event or from the page's own /api/state after a reconnect.
function applyState(next: ServerState) {
  const s = get();
  if (next.lang && next.lang !== lang && !new URLSearchParams(location.search).has("lang")) return location.reload();  // texts are read once
  const docChanged = s.S.doc.path !== next.doc.path;
  if (s.S.settings.agent) next.settings = {...next.settings, agent: s.S.settings.agent, model: s.S.settings.model};
  next.selection ||= [];
  // Keep already-loaded skills when state only announces skillsVersion (1.2 MB saved per SSE state event).
  if (next.skills !== undefined) {
    skillsVersionLoaded = next.skillsVersion;
  } else if (s.S.skills !== undefined) {
    next = {...next, skills: s.S.skills};
  }
  set({S: next, ...(docChanged ? {canvasLayers: []} : {})});
  if (next.skillsVersion && (next.skillsVersion !== skillsVersionLoaded || !get().S.skills)) {
    void loadSkills(next.skillsVersion);
  }
  if (docChanged) {
    chatNavigation++;
    lastRemarksJson = "";
    if (projectBase) document.title = (next.doc.name || "Project") + " · FigCraft Review";
    skillRequest++;
    set((st) => ({library: st.library && {...st.library, screen: "catalog", detail: null}, gallery: null, chat: null,
                  draftSkills: null, draftAuto: true, R: {...st.R, list: []}}));
    clearDraft(); loadRemarks();
    const url = new URL(location.href);
    const requested = projectBase && url.searchParams.get("chat");
    const last = requested && next.chats.some(c => c.id === requested) ? requested : projectBase && localStorage.getItem(projectBase + "/chat");
    if (requested) {
      url.searchParams.delete("chat");
      history.replaceState(history.state, "", url);
    }
    if (last && next.chats.some(c => c.id === last)) void openChat(last);
  }
  const chat = get().chat;
  if (chat && !next.chats.some((c) => c.id === chat.id)) set({chat: null});
}

export function connect() {
  function openStream() {
    const id = get().chat?.id;
    const es = new EventSource(projectBase + "/api/events" + (id ? "?chat=" + encodeURIComponent(id) : ""));
    function reconnect() {
      es.onmessage = null;
      es.onerror = null;
      es.close();
      setTimeout(openStream, 2000);
    }
    es.onerror = reconnect;
    es.onmessage = (m) => {
      const e = JSON.parse(m.data);
      if (e.type === "state") applyState(e.state);
      else if (e.type === "model-visibility") {
        set((st) => ({S: {...st.S, settings: {...st.S.settings, hiddenModels: e.hiddenModels}}}));
      }
      else if (e.type === "downloads") {
        set((st) => ({S: {...st.S, downloads: e.downloads}}));
      }
      else if (e.type === "skill-mode") {
        skillsVersionLoaded = e.skillsVersion ?? skillsVersionLoaded;
        set((st) => ({S: {...st.S, skillsVersion: e.skillsVersion ?? st.S.skillsVersion,
          skills: (st.S.skills || []).map((k) => k.name === e.name ? {...k, mode: e.mode} : k)}}));
      }
      else if (e.type === "selection") set((st) => ({S: {...st.S, selection: e.selection || []}}));
      else if (e.type === "running") { set((st) => ({S: {...st.S, running: e.running}})); flushQueue(); }
      else if (e.type === "skills") {
        if (Array.isArray(e.skills)) {
          skillsVersionLoaded = e.skillsVersion;
          set((st) => ({S: {...st.S, skills: e.skills, skillsVersion: e.skillsVersion ?? st.S.skillsVersion}}));
        } else {
          set((st) => ({S: {...st.S, skillsVersion: e.skillsVersion ?? st.S.skillsVersion}}));
          void loadSkills(e.skillsVersion);
        }
      }
      else if (e.type === "remarks") loadRemarks();
      else if (e.type === "chat" || e.type === "chat-patch") {
        const event: ChatUpdate = e;
        const meta = event.type === "chat" ? event.chat : event.meta;
        const id = event.type === "chat" ? event.chat.id : event.id;
        for (const capture of pendingChatRequests) capture(event);
        const st = get();
        if (meta && meta.file !== st.S.doc.path) return;
        const chat = st.chat?.id === id ? updateChat(st.chat, event) : st.chat;
        if (st.chat?.id === id && !chat) return reconnect();
        if (meta) {
          const {title, agent, model, updated} = meta, sum = {id, title, agent, model, updated};
          const chats = [...st.S.chats], i = chats.findIndex((x) => x.id === id);
          if (i >= 0) chats[i] = sum; else chats.unshift(sum);
          set({S: {...st.S, chats}, chat});
        } else if (chat !== st.chat) set({chat});
      }
    };
  }
  openStream();
  setInterval(() => { if (!document.hidden) loadRemarks(); }, 8000);  // the agent changes them through review.py
}

// ---- keys for the whole page ----

export function toggleWorkspaceMode() {
  const s = get();
  if (!s.canvasOpen) return;
  const next = s.workspaceMode === "dock" ? "side" : "dock";
  setSync({
    workspaceMode: next,
    menu: null,
    ...(next === "dock" ? {settingsOpen: false, library: null, view: "chat", dockPeek: false} : {}),
  });
  ed.editor()?.focus();
}

export function focusAgentInput() {
  const s = get();
  if (s.settingsOpen || s.library || s.view !== "chat") {
    setSync({settingsOpen: false, library: null, view: "chat", menu: null});
  } else if (s.menu) {
    closeMenu();
  }
  window.focus();
  ed.editor()?.focus();
}

export function onKey(e: KeyboardEvent) {
  const s = get();
  if (e.defaultPrevented || e.isComposing) return;
  if (s.library) {
    if (e.key === "Escape") { e.preventDefault(); libraryBack(); }
    else if (s.library.screen === "card" && ["ArrowLeft", "ArrowRight"].includes(e.key)
      && !e.defaultPrevented && !e.isComposing && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey
      && !(e.target as Element).closest?.("input, textarea, select, [contenteditable=true]")) {
      e.preventDefault(); stepSkill(e.key === "ArrowRight" ? 1 : -1);
    }
    return;
  }
  if (s.canvasOpen && commandKey(e) && !e.shiftKey && !e.altKey && (e.code === "KeyJ" || (!e.code && ["j", "о"].includes(e.key.toLowerCase())))) { e.preventDefault(); return toggleWorkspaceMode(); }
  if (s.canvasOpen && commandKey(e) && !e.shiftKey && !e.altKey && (e.code === "KeyK" || (!e.code && ["k", "л"].includes(e.key.toLowerCase())))) { e.preventDefault(); return focusAgentInput(); }
  if (commandKey(e) && !e.shiftKey && !e.altKey && (e.code === "KeyN" || (!e.code && ["n", "т"].includes(e.key.toLowerCase())))) { e.preventDefault(); return newChat(); }
  if (commandKey(e) && !e.shiftKey && !e.altKey && (e.code === "Comma" || (!e.code && [",", "б"].includes(e.key)))) { e.preventDefault(); return set({settingsOpen: !s.settingsOpen, menu: null}); }
  if (s.menu === "chats" && ["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return chatsKeys(e);
  if (e.key !== "Escape") { if (s.view === "remarks" && !s.settingsOpen && !s.menu) remarkKeys(e); return; }
  if (s.menu) closeMenu();
  else if (s.settingsOpen) set({settingsOpen: false});
  else if (s.target) set({target: null});  // the next message goes to the chat again
  else if (s.view === "remarks") { setSync({view: "chat"}); ed.editor().focus(); }
  else if (s.canvasOpen && s.workspaceMode === "dock" && s.dockPeek && !running()) set({dockPeek: false});
  else if (running()) {  // one Esc is easy to press by chance: the second, within a moment, stops the agent
    if (s.escArmed) return stop();
    set({escArmed: true});
    clearTimeout(escTimer);
    escTimer = setTimeout(() => set({escArmed: false}), 1500);
  }
}
let escTimer: ReturnType<typeof setTimeout> | undefined;
function chatsKeys(e: KeyboardEvent) {  // ↑ ↓ through the remarks and the chats in the open menu, Enter opens
  e.preventDefault();
  const rows = [...document.querySelectorAll<HTMLElement>(".menu [data-remarks], .menu [data-id]")], i = rows.findIndex((r) => r.classList.contains("on"));
  if (e.key === "Enter") return rows[i]?.querySelector<HTMLElement>(".grow")?.click();
  rows[i]?.classList.remove("on");
  rows[(i + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length]?.classList.add("on");
}
export const remarksCount = () => {
  const s = get(), open = s.R.list.filter((r) => r.status === "open").length + s.R.comments.filter((c) => !c.answered).length;
  return t("{open} открыто · {1} ждёт ответа", {open, 1: waiting(s).length + answered(s).length});
};
export const pinnedCount = () => plural(pinned().length, ["закреплён", "закреплено", "закреплено"]);
