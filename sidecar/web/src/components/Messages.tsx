// The conversation: the start card of an empty chat, the designer's messages and the agent's answers.
import {t} from "../i18n";
import {Fragment, memo, useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import {api, type Agent, type Message, type Seg, type Step} from "../api";
import {aimAt, continueTurn, copyMessage, freshChat, mixDraft, openMenu, openViewer, polishDraft, requestChat, runAct, showRemarks, spreadDraft, startChoices, startPicked, toast, unqueue} from "../actions";
import {showLayers} from "../canvas";
import {editor} from "../composer";
import {RunStats} from "./RunStats";
import {clock, duration, groupSteps, imageUrl, layerType, md, plural, short, splitAnswer, tokens, type Block} from "../lib/format";
import {visibleModelGroups} from "../lib/models";
import {agentOf, get, modelName, set, useApp, type State} from "../store";
import {Chip, FileTile, Icon, Mark, Md, Picture} from "./bits";
import {AiStatusIcon, ElapsedTimer, GlideMenu, StatusRing} from "./primitives";
import {ReviewBar} from "./Remarks";

const MSG_WINDOW = 60;

export function Messages() {
  const s = useApp(s => [s.chat, s.queued, s.canvasOpen, s.S.agents, s.S.settings.hiddenModels]), main = useRef<HTMLElement>(null), atBottom = useRef(true);
  const chat = s.chat;
  const msgs = chat?.messages;
  const [visibleCount, setVisibleCount] = useState(MSG_WINDOW);
  const anchorRef = useRef<{scrollHeight: number; scrollTop: number} | null>(null);
  useEffect(() => {
    setVisibleCount(MSG_WINDOW);
    anchorRef.current = null;
  }, [chat?.id]);
  const {ends, current, pickedByRun} = useMemo(() => {
    const ends: Record<string, number> = {};
    const current = new Map<string, number>();
    const pickedByRun = new Map<string, NonNullable<Message["variants"]>["picked"]>();
    if (msgs) {
      msgs.forEach((m, i) => {
        const r = runOf(m);
        if (r) ends[r] = i;  // the run's bar goes under whatever of it came last
        if (m.variants?.run) pickedByRun.set(m.variants.run, m.variants.picked);
        if (m.lane && (!m.lane.kind || m.lane.kind === "more" || m.lane.kind === "retry")) current.set(`${m.lane.run}:${m.lane.n}`, i);
      });
    }
    return {ends, current, pickedByRun};
  }, [msgs]);
  useLayoutEffect(() => {
    const m = main.current;
    if (!m) return;
    if (anchorRef.current) {
      m.scrollTop = anchorRef.current.scrollTop + (m.scrollHeight - anchorRef.current.scrollHeight);
      anchorRef.current = null;
    } else if (atBottom.current) {
      m.scrollTop = m.scrollHeight;
    }
  });
  const onScroll = () => { const m = main.current!; atBottom.current = m.scrollHeight - m.scrollTop - m.clientHeight < 40; };
  if (!msgs?.length) return <main id="main"><Start /></main>;
  const last = msgs.length - 1;
  const start = Math.max(0, msgs.length - visibleCount);
  const showEarlier = () => {
    const m = main.current;
    if (m) anchorRef.current = {scrollHeight: m.scrollHeight, scrollTop: m.scrollTop};
    setVisibleCount((c) => c + MSG_WINDOW);
  };
  const row = (m: Message, i: number) => m.role === "user"
    ? (m.toLane && m.auto ? <div className="automsg">{t("Оркестратор → вариант {n} «{title}»: {5}", {n: m.toLane.n, title: m.toLane.title, 5: short(m.text || "", 120)})}</div>
      : m.auto ? <div className="automsg">{t("Чат попросил оркестратора сравнить варианты")}</div> : <UserMessage canvasOpen={s.canvasOpen} msg={m} />)
    : m.lane ? <LaneCard msg={m} index={i} current={current.get(`${m.lane.run}:${m.lane.n}`) === i}
        picked={pickedByRun.get(m.lane.run)} agents={s.S.agents} hiddenModels={s.S.settings.hiddenModels} />
    : <Answer msg={m} index={i} isLast={i === last} />;
  return (
    <main id="main" ref={main} onScroll={onScroll}>
      {start > 0 && (
        <div className="history-more">
          <button type="button" className="btn" data-show-earlier onClick={showEarlier}>
            {t("Показать ранние сообщения ({0})", {0: plural(start, ["сообщение", "сообщения", "сообщений"])})}
          </button>
        </div>
      )}
      {msgs.slice(start).map((m, offset) => {
        const i = start + offset;
        return <Fragment key={i}>{row(m, i)}{runOf(m) && ends[runOf(m)!] === i && <RunBar run={runOf(m)!} messages={msgs} agents={s.S.agents} />}</Fragment>;
      })}
      {(s.queued[chat!.id] || []).map((segs, k) => <UserMessage canvasOpen={s.canvasOpen} key={"q" + k} msg={{role: "user", segments: segs}} queue={k} />)}
    </main>
  );
}

function Start() {
  const s = useApp(s => [s.start, s.R, s.canvasOpen ? s.canvasLayers : s.S.selection]);
  return (
    <div className="empty">
      <div className="intro"><h1>{t("Что поправить в макете?")}</h1><p>{t("Агент видит файл, выделение и замечания. Правки появляются на холсте сразу.")}</p></div>
      {!s.start.off && (
        <div className="start" id="start">
          <div className="shead"><span>{t("С чего начать")}</span><span>Esc</span></div>
          <GlideMenu rowSelector=".choice, .other">
            {startChoices(s).map((c, k) => (
              <button key={k} className={`choice ${k === s.start.pick ? "on" : ""}`} data-start={k} onClick={() => { set({start: {...s.start, pick: k}}); startPicked(k); }}>
                <span>{k + 1}</span><span><b>{c.title}</b><small>{c.desc}</small></span>
              </button>
            ))}
            <button className="other" id="startOther" onClick={() => { set({start: {...s.start, off: true}}); editor().focus(); }}>{t("Что-то другое…")}</button>
          </GlideMenu>
          <div className="sfoot"><kbd>1–3</kbd><span className="caption">{t("выбрать")}</span><button className="btn primary" id="startGo" onClick={() => startPicked()}>{t("Начать ↵")}</button></div>
        </div>
      )}
    </div>
  );
}

const UserMessage = memo(function UserMessage({msg, queue, canvasOpen}: {msg: Message; queue?: number; canvasOpen: boolean}) {
  const segs: Seg[] = msg.segments || [{kind: "text", text: msg.text}];
  const pics = segs.filter((x) => x.kind === "image" && x.path), files = segs.filter((x) => x.kind === "file");
  const body = segs.filter((x) => x.kind !== "image" && x.kind !== "file");
  return (
    <div className={`umsg${queue != null ? " queued" : ""}`}>
      {pics.length > 0 && <div className="thumbs">{pics.map((p, i) => <Picture key={i} s={p} i={i} onOpen={() => openViewer(pics, i)} />)}</div>}
      {(body.length > 0 || files.length > 0) && (
        <div className="me">{files.map((f, i) => <FileTile key={i} s={f} />)}{body.map((x, i) => x.kind === "text" ? x.text : x.kind === "layer" && x.id != null && canvasOpen
          ? <button key={i} className="layer-link" onClick={() => showLayers([x.id!])}><Chip c={x} /></button> : <Chip key={i} c={x} />)}</div>
      )}
      {(msg.times || 0) > 1 && <span className="caption times-note">{t("×{times} варианта · оркестратор и дорожки", {times: msg.times})}</span>}
      {msg.draft && <span className="caption times-note">{t("Набросок · быстрый первый макет")}</span>}
      {msg.parallel && <span className="caption times-note">{t("Параллельно · {0}", {0: plural(msg.parallel, ["экран", "экрана", "экранов"])})}</span>}
      {msg.toLane && <span className="caption times-note to-lane"><Icon n="branch" />{t("в вариант ")}{msg.toLane.n} · {msg.toLane.title}</span>}
      {queue == null && <button className="copy" title={t("Скопировать сообщение: вставится с чипами")} onClick={() => copyMessage(segs)}><Icon n="copy" />{t("Копировать")}</button>}
      {queue != null && <span className="caption">{t("в очереди · после этого ответа ")}<button data-unqueue={queue} onClick={() => unqueue(queue)}>{t("убрать")}</button></span>}
    </div>
  );
});

const STATUS: Record<string, string> = {ok: "✓", error: "×", run: "", stopped: "–"};
function StepShot({picture, pictures}: {picture: Seg; pictures: Seg[]}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;  // screenshots can expire or be cleared in settings
  return <button className="picture" data-picture="" aria-label={t("Открыть {0}", {0: picture.label})}
    onClick={() => openViewer(pictures, pictures.findIndex((p) => p.path === picture.path))}>
    <img src={imageUrl(picture.path!)} alt={picture.label} loading="lazy" onError={() => setFailed(true)} />
  </button>;
}

function StepRow({s, pictures}: {s: Step; pictures?: Seg[]}) {
  const [, tick] = useState(0);
  useEffect(() => { if (s.status !== "run" || !s.t0) return; const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, [s.status, s.t0]);
  const [name, ...rest] = String(s.label).split(" · ");
  const time = s.status === "run" ? (s.t0 ? clock(Math.max(0, Date.now() / 1000 - s.t0)) : "") : s.took != null ? `${s.took}s` : "";
  const shots: Seg[] = (s.shots || []).map((path) => ({kind: "image", path, label: s.label}));
  return <>
    <div className={`step ${s.status}`}><i>{STATUS[s.status] ?? ""}</i><span className="name">{name}</span><code>{rest.join(" · ")}</code><span className="time">{time}</span></div>
    {shots.length > 0 && <div className="thumbs step-shots">{shots.map((p) => <StepShot key={p.path} picture={p} pictures={pictures || shots} />)}</div>}
  </>;
}
const TextBlock = memo(function TextBlock({
  text, streaming, canvasOpen, idsKey,
}: {
  text: string; streaming?: boolean; canvasOpen: boolean; idsKey: string;
}) {
  const html = useMemo(() => {
    const rendered = md(text);
    if (!canvasOpen) return rendered;
    const known = new Set(idsKey ? idsKey.split(",").map(Number) : []);
    // An unqualified #number can also name a remark or a colour. Link only known layers
    // or an explicit FigCraft layer reference. md() has already escaped user-supplied HTML.
    return rendered.replace(/(figcraft\s+)?#(\d+)(?![\w])/gi, (whole, prefix, id) =>
      prefix || known.has(Number(id)) ? `<button class="layer-id" type="button" data-layer="${id}">${whole}</button>` : whole);
  }, [text, canvasOpen, idsKey]);
  if (!canvasOpen) return <Md className={`text${streaming ? " streaming" : ""}`} html={html} />;
  return <div className={`text${streaming ? " streaming" : ""}`} dangerouslySetInnerHTML={{__html: html}}
    onClick={e => { const layer = (e.target as Element).closest<HTMLElement>("[data-layer]"); if (layer) void showLayers([Number(layer.dataset.layer)]); }} />;
});

function Blocks({list, pictures, idsKey, canvasOpen}: {list: Block[]; pictures: Seg[]; idsKey: string; canvasOpen: boolean}) {
  return <>{list.map((p, k) => {
    if (p.kind === "steps") return <div className="steps" key={k}>{p.list.map((st, j) => <StepRow key={st.id || j} s={st} pictures={pictures} />)}</div>;
    return <TextBlock key={k} text={p.text} streaming={p.streaming} canvasOpen={canvasOpen} idsKey={idsKey} />;
  })}</>;
}

async function answerAct(act: "show" | "undo" | "allow", index: number, tools?: string[]) {
  const chat = get().chat;
  if (!chat) return;
  try {
    if (act === "show" && get().canvasOpen) await showLayers(chat.messages[index].changes?.ids || []);
    else if (act === "show") await api("/api/show", {chat: chat.id, index});
    else if (act === "undo") { await api("/api/undo", {chat: chat.id, index}); toast(t("Правки агента отменены")); }
    else set({chat: await requestChat("/api/allow", {chat: chat.id, tools})});
  } catch (err) { toast((err as Error).message); }
}

function AnswerCopy({text}: {text: string}) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };
  return (
    <div className="ans-actions">
      <button type="button" className={`ans-act${copied ? " ok" : ""}`} title={copied ? t("Скопировано") : t("Скопировать ответ")}
        aria-label={copied ? t("Скопировано") : t("Скопировать ответ")} onClick={copy}>
        <Icon n={copied ? "check" : "copy"} />
      </button>
    </div>
  );
}

const Answer = memo(function Answer({msg, index, isLast}: {msg: Message; index: number; isLast: boolean}) {
  const s = useApp(s => [s.chat?.id, s.canvasOpen, s.foldOpen.has(`${s.chat?.id}:${index}`), s.statsOpen, msg.error && s.S.agents]);
  const foldKey = `${s.chat?.id}:${index}`, foldIsOpen = s.foldOpen.has(foldKey), ch = msg.changes;
  const idsKey = useMemo(() => (ch?.ids || []).join(","), [ch?.ids]);
  const {head, tail, calls, says} = useMemo(() => splitAnswer(msg.parts || [], msg.running), [msg.parts, msg.running]);
  const headBlocks = useMemo(() => (foldIsOpen ? groupSteps(head) : []), [foldIsOpen, head]);
  const tailBlocks = useMemo(() => groupSteps(tail), [tail]);
  const pictures: Seg[] = useMemo(() => (msg.parts || []).flatMap((p) => p.kind === "step"
    ? (p.shots || []).map((path) => ({kind: "image", path, label: p.label})) : []), [msg.parts]);
  const tools = [...new Set((msg.denied || []).map((d) => d.tool))];
  const rows = (ch?.layers || []);
  const [cursor, setCursor] = useState(-1);
  const available = ch?.ids.filter(id => !rows.some(row => row.id === id && row.removed)) || [];
  function step(direction: number) {
    const next = cursor < 0 ? (direction > 0 ? 0 : available.length - 1) : (cursor + direction + available.length) % available.length;
    setCursor(next);
    void showLayers([available[next]]);
  }
  const more = ch ? ch.ids.length - rows.length : 0;
  const answerText = useMemo(() => (msg.parts || []).filter((p): p is {kind: "text"; text: string} => p.kind === "text").map((p) => p.text).join("\n\n").trim(), [msg.parts]);
  return (
    <div className="agent" data-i={index}>
      {!!msg.skills?.length && (
        <div className="skills">{t("Навыки")}{msg.skills.map((k) => (
          <span key={k.name} className={`chip skill g-${k.group}`} title={k.name}><i className="sq" /><span>{k.title}</span>{k.level === "auto" && <span className="lv auto">{t("сам")}</span>}</span>
        ))}</div>
      )}
      {msg.effort && (
        <div className={`effort-pill ${msg.effort}`}>
          <span className="effort-bars" aria-hidden="true">
            <i className="on" style={{height: 4}} />
            <i className={msg.effort !== "low" ? "on" : ""} style={{height: 7}} />
            <i className={msg.effort === "high" || msg.effort === "xhigh" || msg.effort === "max" ? "on" : ""} style={{height: 10}} />
          </span>
          <span>{{low: "Low", medium: "Medium", high: t("Подумать"), xhigh: "XHigh", max: t("Подумать глубже")}[msg.effort]}</span>
        </div>
      )}
      {head.length > 0 && (
        <details className="fold" open={foldIsOpen} onToggle={(e) => {
          const open = (e.target as HTMLDetailsElement).open, f = new Set(get().foldOpen);
          if (open === f.has(foldKey)) return;
          open ? f.add(foldKey) : f.delete(foldKey); set({foldOpen: f});
        }}>
          <summary>
            <AiStatusIcon state="thinking" size={14} />
            <span>{[calls && plural(calls, ["вызов", "вызова", "вызовов"]), says && plural(says, ["сообщение", "сообщения", "сообщений"])].filter(Boolean).join(" · ")}</span>
            <svg className="fold-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </summary>
          {foldIsOpen && <div className="fold-trace"><Blocks list={headBlocks} pictures={pictures} idsKey={idsKey} canvasOpen={s.canvasOpen} /></div>}
        </details>
      )}
      <Blocks list={tailBlocks} pictures={pictures} idsKey={idsKey} canvasOpen={s.canvasOpen} />
      {msg.running && !msg.parts?.length && (
        <div className="typing" role="status"><AiStatusIcon state="thinking" size={16} /><span className="shimmer">{t("Думает…")}</span><ElapsedTimer /></div>
      )}
      {!msg.running && answerText && <AnswerCopy text={answerText} />}
      {msg.variants && <div className="changes runline"><Icon n="branch" /><span className="grow">{msg.variants.axis === "screens"
        ? t("Параллельно · {0}: рамки {1}, дорожки ниже", {0: plural(msg.variants.count, ["экран", "экрана", "экранов"]), 1: msg.variants.frames.map((f) => `#${f}`).join(", ")})
        : t("Варианты ×{count}: рамки {3}, дорожки ниже", {count: msg.variants.count, 3: msg.variants.frames.map((f) => `#${f}`).join(", ")})}</span></div>}
      {ch && !msg.running && (
        <div className="changed">
          <div className="chead">
            <b>{t("Изменено на холсте")}</b>
            <small title={ch.ids.length ? plural(ch.ids.length, ["слой", "слоя", "слоёв"]) : undefined}>{plural(ch.steps, ["шаг", "шага", "шагов"])}</small>
            {ch.undone ? <small style={{flex: "none"}}>{t("Отменено")}</small> : <>
              {ch.ids.length > 0 && <button className="btn" data-act="show" onClick={() => answerAct("show", index)}>{t("Показать")}</button>}
              <button className="btn" data-act="undo" title={t("edit.undo × {steps}, если поверх ничего не правили", {steps: ch.steps})} onClick={() => answerAct("undo", index)}>{t("Отменить")}</button>
            </>}
          </div>
          {s.canvasOpen && !ch.undone && available.length > 1 && <div className="change-nav">
            <button className="btn" aria-label={t("Предыдущий слой")} onClick={() => step(-1)}>←</button>
            <small>{cursor < 0 ? plural(available.length, ["слой", "слоя", "слоёв"]) : (cursor + 1) + " / " + available.length + " · #" + available[cursor]}</small>
            <button className="btn" aria-label={t("Следующий слой")} onClick={() => step(1)}>→</button>
          </div>}
          {rows.length > 0 && (
            <div className="change-chips">
              {rows.map((l) => l.removed
                ? <div className="change removed" key={l.id}><i>−</i><span className="name">{t("удалён")}</span><code>#{l.id}</code></div>
                : <button type="button" className="change" key={l.id} title={[l.name, l.top, layerType(l.type)].filter(Boolean).join(" · ")}
                    disabled={ch.undone} onClick={() => s.canvasOpen ? showLayers([l.id]) : answerAct("show", index)}>
                    <i>~</i><span className="name">{l.name}</span><small>{[l.top, layerType(l.type)].filter(Boolean).join(" · ")}</small><code>#{l.id}</code>
                  </button>)}
              {more > 0 && <div className="change more-chip"><i>…</i><small>{t("и ещё {1}", {1: plural(more, ["слой", "слоя", "слоёв"])})}</small></div>}
            </div>
          )}
        </div>
      )}
      {msg.error && <Broken msg={msg} isLast={isLast} s={s} />}
      {msg.projectSaved && <div className="changes"><i>✓</i>{t("Проект сохранён")}</div>}
      {msg.saveError && <p role="alert">{t("Автосохранение не удалось. Нажмите «Сохранить проект» на холсте.")} {msg.saveError}</p>}
      {msg.saved && <div className="changes"><i>✓</i><span className="grow">{t("Сохранил {1}", {1: msg.saved.split("/").slice(-2).join("/")})}</span></div>}
      {!!msg.marked?.length && (
        <div className="changes"><i>✓</i><span className="grow">{msg.marked.map((m) => `#${m.num} → ${m.status === "review" ? t("Проверь") : t("Вопрос")}`).join(", ")}</span>
          <button className="btn" data-act="remarks" onClick={showRemarks}>{t("Замечания ›")}</button></div>
      )}
      {!!msg.proposed?.length && <ReviewBar nums={msg.proposed} />}
      {!!msg.denied?.length && isLast && !msg.running && (
        <div className="deny"><b>{t("Не хватило доступа")}</b>{msg.denied.map((d, k) => <code key={k}>{d.label}</code>)}
          <div className="row"><span className="caption">{t("только в этом чате")}</span>
            <button className="btn primary" data-act="allow" title={tools.join(", ")} onClick={() => answerAct("allow", index, tools)}>{t("Разрешить и продолжить")}</button></div>
        </div>
      )}
      {!msg.running && (msg.usage || msg.took || msg.cost != null) ? <RunStats msg={msg} open={s.statsOpen} /> : null}
      {isLast && !msg.running && !msg.error && msg.draft && (
        <div className="draftbar">
          <button className="btn primary" data-draft-act="polish" onClick={polishDraft}>{t("Доработать до чистовика")}</button>
          <button className="btn" data-draft-act="spread" onClick={spreadDraft}>{t("На другие экраны…")}</button>
        </div>
      )}
      {isLast && !msg.running && (msg.usage?.context || 0) >= BIG_CONTEXT && (
        <div className="deny bigctx"><b>{t("Контекст {1}", {1: tokens(msg.usage!.context!)})}</b>
          <span>{t("Каждый запрос агента перечитывает его целиком — так быстро уходят лимиты. Дальше дешевле в новом чате.")}</span>
          <div className="row"><span className="caption">{t("черновик возьмёт итог этого ответа")}</span>
            <button className="btn primary" data-act="fresh" onClick={() => freshChat(msg)}>{t("Новый чат с итогом")}</button></div>
        </div>
      )}
    </div>
  );
});

const runOf = (m: Message) => m.lane?.run || m.compare || m.variants?.run || m.toLane?.run;
const KIND: Record<string, string> = {more: t("Доработка"), spread: t("Перенос на экраны"), adapt: t("Адаптив")};

// VC, VD, VF: one variant, drawn by its own agent in its own frame: the direction, how far it got, its own Показать /
// Отменить; once done — «Доработать» (the next message goes into it) and «Беру этот», or, broken, «Повторить» by any
// agent. «Подробнее» opens the whole answer, as any other.
const LaneCard = memo(function LaneCard({
  msg, index, current, picked, agents, hiddenModels,
}: {
  msg: Message; index: number; current: boolean; picked?: NonNullable<Message["variants"]>["picked"]; agents: Agent[]; hiddenModels?: Record<string, string[]>;
}) {
  const l = msg.lane!, ch = msg.changes, a = agents.find((x) => x.id === msg.agent);
  const [open, setOpen] = useState(false);
  const original = `${msg.agent}/${msg.model || ""}`;
  const [again, setAgain] = useState(original);
  const steps = (msg.parts || []).filter((p): p is Step => p.kind === "step"), now = steps[steps.length - 1];
  const stopped = !msg.running && !msg.error && steps.some((p) => p.status === "stopped");
  const state = msg.running ? "run" : msg.error ? "error" : stopped ? "stopped" : "done";
  const taken = !!picked && !picked.undone;
  const canRetry = !msg.running && current && state !== "done" && !msg.retried;
  const choices = canRetry ? agents.filter((agent) => agent.ok).map((agent) => ({
    agent, models: visibleModelGroups(agent, hiddenModels).flatMap((group) => group.models),
  })).filter(({models}) => models.length) : [];
  const listed = (value: string) => choices.some(({agent, models}) => models.some((model) => `${agent.id}/${model.id}` === value));
  const retryModel = listed(again) ? again : original;
  const retry = () => { const [agent, ...model] = retryModel.split("/"); runAct("/api/lane", {run: l.run, n: l.n, kind: "retry", agent, model: model.join("/")}); };
  return (
    <div className={`lane ${state}${msg.retried ? " retried" : ""}${taken && current && picked!.n === l.n ? " picked" : ""}`} data-lane={l.n} data-i={index}>
      <div className="lhead"><StatusRing state={state} num={l.n} /><Mark id={msg.agent} />
        <span className="idea" title={l.note || l.idea}>{l.kind && KIND[l.kind] ? `${KIND[l.kind]} · ${l.title}` : l.title}</span>
        {state === "run" ? <span className="lane-pill run">{plural(steps.length, ["шаг", "шага", "шагов"])}</span>
          : state === "done" ? <span className="lane-pill done">{t("Готово")}</span>
          : <span className={`lane-pill ${state}`}>{state === "stopped" ? "–" : "×"}</span>}</div>
      <div className="lmeta"><span>{modelName(a, msg.model) || a?.name}</span>
        {l.styleTitle && <span className="chip skill g-style"><i className="sq" /><span>{l.styleTitle}</span></span>}
        <code>#{l.frame}</code>{msg.retried && <small>{t("попытка, запущена снова")}</small>}</div>
      {state === "run" && now && <StepRow s={now} />}
      {msg.error && <div className="error">{short(msg.error, 160)}</div>}
      {!msg.running && (
        <div className="lfoot">
          <small>{ch?.undone ? t("Отменено") : ch ? plural(ch.steps, ["шаг", "шага", "шагов"]) + (msg.took ? ` · ${duration(msg.took)}` : "") : t("без правок")}</small>
          <span className="grow" />
          <button className="btn" data-act="details" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t("Свернуть") : t("Подробнее")}</button>
          {ch && !ch.undone && <>
            {ch.ids.length > 0 && <button className="btn" data-act="show" onClick={() => answerAct("show", index)}>{t("Показать")}</button>}
            <button className="btn" data-act="undo" onClick={() => answerAct("undo", index)}>{t("Отменить")}</button>
          </>}
        </div>
      )}
      {!msg.running && current && state === "done" && !msg.retried && (
        <div className="lnext">
          <button className="btn" data-lane-act="more" title={t("Следующее сообщение — в эту дорожку: её агент, сессия и рамка")}
            onClick={() => aimAt({run: l.run, n: l.n, title: l.title, agent: msg.agent, model: msg.model})}>{t("Доработать")}</button>
          {!taken && l.axis !== "screens" && <button className="btn" data-lane-act="pick" title={t("Остальные рамки запуска и их токены — убрать, этот — оставить. Одним шагом отмены")}
            onClick={() => runAct("/api/pick", {run: l.run, n: l.n}, t("Взят вариант {n}", {n: l.n}))}>{t("Беру этот")}</button>}
        </div>
      )}
      {canRetry && (
        <div className="lnext">
          <small>{t("Ещё раз")}</small>
          <select className="vsel" aria-label={t("Агент и модель повтора")} value={retryModel} onChange={(e) => setAgain(e.currentTarget.value)}>
            {!listed(original) && <option value={original}>{t("Та же модель")}</option>}
            {choices.map(({agent, models}) => <optgroup key={agent.id} label={agent.name}>
              {models.map((m) => <option key={m.id} value={`${agent.id}/${m.id}`}>{m.name}</option>)}</optgroup>)}
          </select>
          <span className="grow" />
          <button className="btn primary" data-lane-act="retry" onClick={retry}>{t("Повторить")}</button>
        </div>
      )}
      {open && <Answer msg={{...msg, changes: undefined, error: undefined}} index={index} isLast={false} />}
    </div>
  );
});

// VG: under a run — its time and cost (where the CLI reports one), then what to do with it: mix, compare again; once
// one is taken, carry it on to the other screens or to other widths, or put everything back.
const RunBar = memo(function RunBar({run, messages: ms, agents}: {run: string; messages: Message[]; agents: Agent[]}) {
  const head = ms.find((m) => m.variants?.run === run);
  if (!head) return null;
  const v = head.variants!, all = ms.filter((m) => m.role === "assistant" && (m === head || m.lane?.run === run || m.compare === run));
  const working = all.filter((m) => m.running).length;
  const cost = all.reduce((sum, m) => sum + (m.cost || 0), 0);
  const free = [...new Set(all.filter((m) => !m.running && m.cost == null).map((m) => agents.find((a) => a.id === m.agent)?.name || m.agent))];
  const took = v.started && v.ended ? Math.round(v.ended - v.started) : 0;  // wall time, in whole minutes once long
  const lanes = new Map<number, {n: number; title: string}>();
  ms.forEach((m) => { if (m.lane?.run === run && !m.lane.kind) lanes.set(m.lane.n, {n: m.lane.n, title: m.lane.title}); });
  const p = v.picked && !v.picked.undone ? v.picked : null;
  const removed = p ? [p.frames.length && plural(p.frames.length, ["рамка", "рамки", "рамок"]),
    p.collections && plural(p.collections, ["коллекция", "коллекции", "коллекций"]), p.styles && plural(p.styles, ["стиль", "стиля", "стилей"])].filter(Boolean) : [];
  const gone = p ? [removed.length && t("убрано: {0}", {0: removed.join(", ")}), p.collection && t("«{collection}» теперь коллекция файла", {collection: p.collection})].filter(Boolean).join("; ") : "";
  const screens = v.axis === "screens";
  const tookStr = took ? ` · ${took >= 60 ? t("{0} мин", {0: Math.round(took / 60)}) : t("{took} с", {took})}` : "";
  return (
    <div className="runbar" data-run={run}>
      <div className="rhead"><Icon n="branch" /><b>{screens
        ? t("Параллельно · {0}{1}", {0: plural(v.count, ["экран", "экрана", "экранов"]), 1: tookStr})
        : t("Варианты ×{count}{2}", {count: v.count, 2: tookStr})}</b><span className="grow" />
        <small>{working ? t("работают {working}", {working}) : [cost ? `$${cost.toFixed(2)}` : "", free.length ? t("{0} без цены", {0: free.join(", ")}) : ""].filter(Boolean).join(" · ")}</small></div>
      {p && <p className="caption">{t("Взят вариант {n} «{title}»{5}.", {n: p.n, title: p.title, 5: gone ? `: ${gone}` : ""})}</p>}
      {v.picked?.undone && <p className="caption">{t("Выбор отменён: рамки и токены вернулись.")}</p>}
      {!working && <div className="row">
        {p ? <>
          <button className="btn primary" data-run-act="spread" title={t("Победитель в своей сессии переоформит остальные экраны")}
            onClick={() => runAct("/api/lane", {run, n: p.n, kind: "spread"})}>{t("Перенести на экраны")}</button>
          <button className="btn" data-run-act="adapt" onClick={() => runAct("/api/lane", {run, n: p.n, kind: "adapt"})}>{t("Адаптив")}</button>
          <span className="grow" />
          <button className="btn" data-run-act="unpick" title={t("edit.undo выбора, если поверх ничего не правили")}
            onClick={() => runAct("/api/pick", {run, undo: true}, t("Выбор отменён"))}>{t("Отменить")}</button>
        </> : screens ? <>
          <span className="grow" />
          <button className="btn" data-run-act="compare" onClick={() => runAct("/api/compare", {run})}>{t("Проверить вместе")}</button>
        </> : <>
          {lanes.size > 1 && <button className="btn" data-run-act="mix" title={t("Оркестратор соберёт новый вариант из частей этих")}
            onClick={() => mixDraft([...lanes.values()])}>{t("Смешать…")}</button>}
          <span className="grow" />
          <button className="btn" data-run-act="compare" onClick={() => runAct("/api/compare", {run})}>{t("Сравнить снова")}</button>
        </>}
      </div>}
    </div>
  );
});

// Q, R: the turn broke or the subscription ran out: what is kept, and the way on
// not a bare "usage": a CLI's argument error prints "Usage: …"
const LIMIT = /usage.?limit|rate.?limit|limit (?:reached|exceeded)|hit your limit|quota|лимит|исчерпан/i;
function Broken({msg, isLast, s}: {msg: Message; isLast: boolean; s: State}) {
  const steps = (msg.parts || []).filter((p) => p.kind === "step"), done = steps.filter((p) => p.status === "ok").length;
  const limit = LIMIT.test(msg.error || ""), who = agentOf(msg.agent, s)?.name || t("агента");
  const title = limit ? t("Закончился лимит {who}", {who}) : steps.length ? t("Ход прервался на шаге {0}", {0: done + 1}) : t("Ход прервался");
  const kept = done ? t("Сделано шагов: {done}, они на холсте. ", {done}) : "";
  return (
    <div className={`banner ${limit ? "warn" : "danger"} notice`}><i /><div>
      <b>{title}</b><span>{kept}{msg.error}</span>
      {isLast && !msg.running && <div className="row">
        {limit && <button className="btn" data-act="model" onClick={(e) => { e.stopPropagation(); openMenu("models"); }}>{t("Другая модель…")}</button>}
        <button className="btn primary" data-act="continue" onClick={continueTurn}>{done ? t("Продолжить с шага {0}", {0: done + 1}) : t("Продолжить")}</button>
      </div>}
    </div></div>
  );
}

const BIG_CONTEXT = 120_000;  // tokens: past this a chat's every request costs more than a fresh chat's whole turn
