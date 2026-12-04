// A dashboard draft survives a reload, including the id of a submitted creation.
import {useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import {api, uploadFile, type Agent, type Effort, type Settings, type Skill} from "../api";
import {closeMenu, modelForSend} from "../actions";
import {get, set, useApp} from "../store";
import {Menus} from "./Menus";
import {PromptToolbar, usePromptSend} from "./PromptToolbar";
import {t} from "../i18n";
import {resolveModelForEffort, visibleModelGroups} from "../lib/models";
import {imageUrl} from "../lib/format";
import {Icon, LoadingStatus, Swatches} from "./bits";

const formats = [
  ["Лендинг", "web"], ["Мобильное приложение", "phone"], ["Веб-приложение", "panels"],
  ["Дашборд", "dashboard"], ["Презентация", "slides"],
] as const;
type Format = typeof formats[number][0] | "";
type Reference = {path: string; title: string};
type Draft = {brief: string; format: Format; style: string; draft: boolean; reference?: Reference; choice: string; requestId: string};
const draftKey = "figcraft.review.newProject";
const blank = (): Draft => ({brief: "", format: "", style: "", draft: false, choice: "", requestId: crypto.randomUUID().replaceAll("-", "")});

export function restoreProjectDraftStyle(): string {
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey) || "null");
    return saved ? String(saved.style || "") : "";
  } catch { return ""; }
}

export function writeProjectDraftStyle(style: string): void {
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey) || "null");
    const next = saved ? {...blank(), ...saved, style, requestId: blank().requestId} : {...blank(), style};
    sessionStorage.setItem(draftKey, JSON.stringify(next));
  } catch { /* Private browsing. */ }
}

function restore(): Draft {
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey) || "null");
    return saved ? {...blank(), ...saved, style: String(saved.style || ""), draft: Boolean(saved.draft)} : blank();
  } catch { return blank(); }
}

export function ProjectComposer({
  styles,
  styleOpen,
  selectedStyle,
  onToggleStyles,
  onSelectedStyleChange,
}: {
  styles: Skill[];
  styleOpen: boolean;
  selectedStyle: string;
  onToggleStyles: () => void;
  onSelectedStyleChange: (name: string) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => ({...restore(), style: selectedStyle || restore().style}));
  const s = useApp(s => [s.S.settings, s.S.agents, s.menu]);
  const [ready, setReady] = useState(false);
  const initialChoice = useRef(draft.choice);
  const [error, setError] = useState(""), [busy, setBusy] = useState(false), [uploading, setUploading] = useState(false);
  const lock = useRef(false), input = useRef<HTMLInputElement>(null), field = useRef<HTMLTextAreaElement>(null);

  // Keep draft.style synchronized when picked/cleared from the full-width StyleGallery.
  useEffect(() => {
    setDraft(current => current.style === selectedStyle ? current : {...current, style: selectedStyle, requestId: blank().requestId});
  }, [selectedStyle]);

  useEffect(() => {
    let active = true;
    api<{agents: Agent[]; settings: Settings}>("/api/dashboard/models").then(({agents, settings}) => {
      if (!active) return;
      const available = agents.filter(a => a.ok && visibleModelGroups(a, settings.hiddenModels).length);
      const options = available.flatMap(a => visibleModelGroups(a, settings.hiddenModels).flatMap(group =>
        group.models.map(m => ({agent: a.id, model: m.id}))));
      const group = available[0] && visibleModelGroups(available[0], settings.hiddenModels)[0];
      const selected = options.find(o => JSON.stringify([o.agent, o.model]) === initialChoice.current)
        || options.find(o => o.agent === settings.agent && o.model === settings.model)
        || {agent: available[0]?.id, model: group && resolveModelForEffort(group, settings.effort).id};
      set(st => ({S: {...st.S, agents, settings: {...st.S.settings, ...settings, ...selected}}}));
      setReady(true);
    }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, []);

  const {agent, model} = s.S.settings;
  useEffect(() => {
    if (!ready || !model) return;
    const choice = JSON.stringify([agent, model]);
    setDraft(current => current.choice === choice ? current : {...current, choice, requestId: blank().requestId});
  }, [ready, agent, model]);
  useEffect(() => {
    try { sessionStorage.setItem(draftKey, JSON.stringify({...draft, style: selectedStyle})); } catch { /* Private browsing. */ }
  }, [draft, selectedStyle]);
  useLayoutEffect(() => {
    const el = field.current;
    if (el) { el.style.height = "auto"; el.style.height = el.scrollHeight + "px"; }
  }, [draft.brief]);
  useEffect(() => {
    if (!s.menu) return;
    const outside = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest(".menu, #pickerBtn, #effortBtn"))) closeMenu();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault(); closeMenu();
      document.getElementById(s.menu === "effort" ? "effortBtn" : "pickerBtn")?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", closeMenu);
    const dashboard = field.current?.closest("main");
    dashboard?.addEventListener("scroll", closeMenu);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", closeMenu);
      dashboard?.removeEventListener("scroll", closeMenu);
    };
  }, [s.menu]);

  const activeStyle = useMemo(() => styles.find(k => k.name === selectedStyle), [styles, selectedStyle]);

  function edit(patch: Partial<Draft>) {
    if ("style" in patch) {
      const nextStyle = patch.style || "";
      writeProjectDraftStyle(nextStyle);
      onSelectedStyleChange(nextStyle);
    }
    setDraft(current => {
      const next = {...current, ...patch, style: "style" in patch ? (patch.style || "") : selectedStyle, requestId: blank().requestId};
      try { sessionStorage.setItem(draftKey, JSON.stringify(next)); } catch { /* Private browsing. */ }
      return next;
    });
    setError("");
  }

  const canSend = !!model && !!draft.brief.trim() && !busy && !uploading;
  const send = usePromptSend(canSend, canSend, submit);

  async function attach(file?: File) {
    if (!file || lock.current || uploading) return;
    if (!file.type.startsWith("image/")) { setError(t("Выберите изображение")); return; }
    setUploading(true);
    try { const {path} = await uploadFile(file); edit({reference: {path, title: file.name || t("Референс")}}); }
    catch (e) { setError((e as Error).message); }
    finally { setUploading(false); }
  }

  async function submit(effort?: Effort) {
    if (lock.current || uploading || !canSend) return;
    lock.current = true; setBusy(true); setError("");
    try {
      const result = await api<{url: string}>("/api/projects/create", {
        requestId: draft.requestId, brief: draft.brief, format: draft.format && t(draft.format),
        ...(selectedStyle ? {style: selectedStyle} : {}),
        ...(draft.draft ? {draft: true} : {}),
        reference: draft.reference, ...modelForSend(get(), effort),
      });
      try { sessionStorage.removeItem(draftKey); } catch { /* Private browsing. */ }
      location.assign(result.url);
    } catch (e) { setError((e as Error).message); lock.current = false; setBusy(false); }
  }

  return <section className="dashboard-create" aria-labelledby="create-title">
    <h1 id="create-title">{t("Новый макет")}</h1>
    <div className="dashboard-formats">{formats.map(([name, icon]) =>
      <button key={name} type="button" aria-pressed={draft.format === name} disabled={busy}
        onClick={() => { edit({format: draft.format === name ? "" : name}); field.current?.focus(); }}>
        <Icon n={icon} />{t(name)}</button>)}</div>
    <form className={`box prompt-box dashboard-prompt${send.charging ? " charging" : ""}`}
      data-effort={send.charging ? send.tier.key : undefined} onSubmit={e => { e.preventDefault(); void submit(); }}>
      {draft.reference && <div className="attachments"><div className="attachment">
        <span className="picture"><img src={imageUrl(draft.reference.path)} alt={draft.reference.title} /></span>
        <button type="button" className="remove-image" disabled={busy} aria-label={t("Убрать референс")}
          onClick={() => edit({reference: undefined})}>×</button>
      </div></div>}
      <div className="editor-wrap"><textarea className="editor" ref={field} rows={1} aria-label={t("Опишите макет")}
        placeholder={t("Опишите макет, который хотите создать…")} value={draft.brief} disabled={busy}
        onChange={e => edit({brief: e.target.value})}
        onPaste={e => { const file = e.clipboardData.files[0]; if (file) { e.preventDefault(); void attach(file); } }}
        onKeyDown={e => {
          if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
          e.preventDefault();
          if (!e.repeat) send.beginCharge("key");
        }} onKeyUp={e => { if (e.key === "Enter" && send.pressRef.current === "key") send.releaseCharge(); }}
        onBlur={() => { if (send.pressRef.current === "key") send.cancelCharge(); }} /></div>
      <input hidden type="file" accept="image/*" ref={input} onChange={e => { void attach(e.target.files?.[0]); e.target.value = ""; }} />
      <PromptToolbar send={send} locked={busy} attachDisabled={uploading} attachLabel={t("Референс")} sendLabel={t("Создать макет")}
        emptyLabel={ready ? t("Нет доступных агентов") : t("Загрузка моделей…")} hint={uploading ? t("Загружаю…") : ""}
        onAttach={() => input.current?.click()} />
    </form>
    <div className="modelrow subrow dashboard-subrow">
      {styles.length > 0 && <div className="dashboard-style-wrap">
        <button type="button" className={`draftbtn stylebtn${selectedStyle ? " on" : ""}${styleOpen ? " open" : ""}`}
          id="styleBtn" aria-expanded={styleOpen} aria-controls="styleGallery" disabled={busy}
          title={t("Стиль или дизайн-система")}
          onClick={() => { if (!styleOpen) closeMenu(); onToggleStyles(); }}>
          {activeStyle ? <Swatches s={activeStyle} /> : <Icon n="palette" />}
          <span>{activeStyle ? activeStyle.title : selectedStyle || t("Стиль")}</span>
          <Icon n="chevron" className={`mode-chev${styleOpen ? " open" : ""}`} />
        </button>
        {selectedStyle && <button type="button" className="dashboard-style-clear" disabled={busy}
          aria-label={t("Убрать стиль")} title={t("Убрать стиль")}
          onClick={() => edit({style: ""})}>×</button>}
      </div>}
      <span className="grow" />
      <button type="button" className={`draftbtn${draft.draft ? " on" : ""}`} id="draftBtn"
        aria-pressed={draft.draft} disabled={busy}
        title={t("Быстрый набросок: один экран за 20–40 с, затем доработка")}
        onClick={() => edit({draft: !draft.draft})}><Icon n="flash" /><span>{t("Набросок")}</span></button>
    </div>
    <Menus />
    {busy && <p><LoadingStatus label={t("Создаю проект…")} /></p>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
