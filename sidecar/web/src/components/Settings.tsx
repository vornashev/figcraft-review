// L: settings for all files: the agents, their access, the skills, the file's chats.
import {t} from "../i18n";
import {useEffect, useMemo, useState} from "react";
import {api, type Agent} from "../api";
import {openLibrary, saveModelVisibility, saveSettings, toast} from "../actions";
import {familyOf, plural, shortPath} from "../lib/format";
import {groupModels, matchesModel, type ModelGroup} from "../lib/models";
import {get, set, useApp} from "../store";
import {Icon, Mark} from "./bits";
import {ReleaseUpdate} from "./ReleaseUpdate";
import {AccessRadios, Lbl} from "./Menus";
import {GlideMenu, ThemeSelector} from "./primitives";

const INSTALL: Record<string, string> = {claude: "https://docs.anthropic.com/en/docs/claude-code", codex: "https://github.com/openai/codex",
  antigravity: "https://antigravity.google/docs/getting-started", pi: "https://github.com/badlogic/pi-mono"};
// the languages by their own names; the chat, the plugin's panel and the agents' prompts follow the choice
const LANGUAGES: [string, string, string][] = [["system", t("Как в системе"), t("русский, если он первый в системе, иначе английский")],
  ["ru", "Русский", ""], ["en", "English", ""]];
const chats = (n: number) => plural(n, ["чат", "чата", "чатов"]);

export const BackTop = ({id = "back", title, sub, onBack, children}: {id?: string; title: string; sub: string; onBack: () => void; children?: React.ReactNode}) => (
  <header className="backtop"><button className="iconbtn" id={id} title={t("Назад")} aria-label={t("Назад")} onClick={onBack}><Icon n="back" /></button>
    <b>{title}</b><small>{sub}</small>{children}</header>
);

function AgentSettings({agent, hidden}: {agent: Agent; hidden?: string[]}) {
  const [open, setOpen] = useState(false);
  const models = useMemo(() => groupModels(agent.models), [agent.models]);
  const hiddenKeys = new Set(hidden);
  const shown = models.filter((model) => !hiddenKeys.has(model.key)).length;
  const info = <>
    <span className="lead"><Mark id={agent.id} /></span>
    <span className="txt">
      <span style={agent.ok ? undefined : {color: "var(--dim)"}}>{agent.name}</span>
      <small title={agent.account || agent.path || ""}>{agent.account ? t("аккаунт {0}", {0: shortPath(agent.account)})
        : agent.ok ? [agent.version?.match(/[\d.]+/)?.[0], shortPath(agent.path)].filter(Boolean).join(" · ") : t("не найден в PATH")}</small>
    </span>
  </>;
  if (!agent.ok) {
    return <div className="crow">{info}<a className="btn" href={INSTALL[familyOf(agent.id)]} target="_blank">{t("Как установить")}</a></div>;
  }
  return <details className="agent-models" data-model-agent={agent.id} onToggle={(e) => setOpen(e.currentTarget.open)}>
    <summary className="crow">{info}
      <span className="count">{shown === models.length ? plural(shown, ["модель", "модели", "моделей"])
        : t("{visible} из {total} моделей", {visible: shown, total: models.length})}</span>
      <Icon n="chevron" className="agent-models-chevron" />
    </summary>
    {open && <ModelVisibility agent={agent.id} models={models} hidden={hiddenKeys} />}
  </details>;
}

function ModelVisibility({agent, models, hidden}: {agent: string; models: ModelGroup[]; hidden: Set<string>}) {
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState(() => new Set<string>());
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = models.filter((model) => matchesModel(model, words));
  const checkedCount = models.filter((model) => !hidden.has(model.key)).length;
  const change = async (selection: string | string[], visible: boolean) => {
    const changed = new Set(typeof selection === "string" ? [selection] : selection);
    setPending((keys) => new Set([...keys, ...changed]));
    try { await saveModelVisibility(agent, selection, visible); }
    finally { setPending((keys) => new Set([...keys].filter((id) => !changed.has(id)))); }
  };
  return <div className="agent-model-controls">
    <div className="search"><Icon n="search" /><input type="search" autoComplete="off" spellCheck={false} aria-label={t("Найти модель")} placeholder={t("Найти модель…")}
      value={query} onChange={(e) => setQuery(e.currentTarget.value)} /></div>
    {models.length > 0 && <div className="agent-model-actions">
      {([[true, t("Выбрать все")], [false, t("Снять все")]] as const).map(([visible, label]) => {
        const disabled = pending.size > 0 || checkedCount === (visible ? models.length : 0);
        return <button key={label} type="button" className="btn" aria-disabled={disabled}
          data-model-bulk={visible ? "show" : "hide"}
          onClick={() => { if (!disabled) void change(models.map((model) => model.key), visible); }}>{label}</button>;
      })}
    </div>}
    {matches.length ? <fieldset className="agent-model-options">
      <legend>{t("Показывать в списках выбора")}</legend>
      <div className="agent-model-list">
        {matches.map((model) => <label className="agent-model-option" key={model.key}>
          <input type="checkbox" checked={!hidden.has(model.key)} aria-disabled={pending.has(model.key) || undefined}
            onChange={(e) => {
              if (!pending.has(model.key)) void change(model.key, e.currentTarget.checked);
            }} />
          <span>{model.name}</span>
        </label>)}
      </div>
    </fieldset> : <div className="caption" role="status">{t("Модели не найдены")}</div>}
  </div>;
}

export function Settings({
  hidden,
  onClose,
  dashboardFolder,
  onFolderSaved,
  reloadOnLanguageChange = false,
}: {
  hidden?: boolean;
  onClose?: () => void;
  dashboardFolder?: string;
  onFolderSaved?: (folder: string) => void;
  reloadOnLanguageChange?: boolean;
}) {
  const {S} = useApp(s => [s.S.settings, s.S.agents, s.S.chats, s.S.skills, s.S.doc, s.S.update]), here = S.chats.length, [asking, setAsking] = useState(false), [listing, setListing] = useState(false);
  const [folder, setFolder] = useState(dashboardFolder ?? "");
  const [folderBusy, setFolderBusy] = useState(false);
  const [folderError, setFolderError] = useState("");
  useEffect(() => {
    if (dashboardFolder !== undefined) setFolder(dashboardFolder);
  }, [dashboardFolder]);
  const relist = async () => {  // the models an agent's CLI lists now: pi's were updated while the app ran
    setListing(true);
    try {
      const r = await api("/api/agents", {action: "refresh"});
      set((s) => ({S: {...s.S, agents: r.agents}}));
      toast(r.changed ? t("Модели обновлены") : t("Модели не изменились"));
    } catch (e) { toast((e as Error).message, {tone: "danger"}); }
    setListing(false);
  };
  const clear = async () => {  // W: asked in its own row, with the count
    setAsking(false);
    for (const c of [...get().S.chats]) await api("/api/delete", {chat: c.id});
    set({chat: null});
  };
  const saveFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFolderBusy(true);
    setFolderError("");
    try {
      const r = await api<{folder: string}>("/api/projects/folder", {folder: folder.trim()});
      setFolder(r.folder);
      onFolderSaved?.(r.folder);
      toast(t("Папка проектов сохранена"), {tone: "ok"});
    } catch (err) {
      setFolderError((err as Error).message);
    } finally {
      setFolderBusy(false);
    }
  };
  const pickLanguage = async (k: string) => {
    const prev = S.settings.language || "system";
    await saveSettings({language: k});
    if (reloadOnLanguageChange && prev !== k) location.reload();
  };
  const inDashboard = dashboardFolder !== undefined;
  return (
    <div className="settings page" id="settings" hidden={hidden}>
      <BackTop title={t("Настройки")} sub={t("для всех файлов")} onBack={onClose || (() => set({settingsOpen: false}))} />
      <div className="body" style={{gap: 8, padding: "8px 12px 16px"}}>
        {S.update && <ReleaseUpdate update={S.update} />}
        <Lbl right={<button className="btn" id="agentsRefresh" disabled={listing} onClick={relist}>
          {listing ? t("Обновляю…") : t("Обновить")}</button>}>{t("Агенты")}</Lbl>
        <div className="card">
          {S.agents.map((a) => <AgentSettings key={a.id} agent={a} hidden={S.settings.hiddenModels?.[a.id]} />)}
        </div>
        <Lbl>{t("Доступ агента")}</Lbl>
        <div className="card"><GlideMenu rowSelector=".rradio"><AccessRadios mode={S.settings.mode} /></GlideMenu></div>
        <Lbl>{t("Тема")}</Lbl>
        <div className="card theme-card"><ThemeSelector /></div>
        <Lbl>{t("Язык")}</Lbl>
        <div className="card" id="language"><GlideMenu rowSelector=".rradio">{LANGUAGES.map(([k, n, d]) => {
          const on = (S.settings.language || "system") === k;
          return <button key={k} className={`rradio ${on ? "on" : ""}`} role="radio" aria-checked={on} data-lang={k} onClick={() => void pickLanguage(k)}>
            <span className="r" /><span>{n}</span><span className="desc">{d}</span></button>;
        })}</GlideMenu></div>
        <Lbl>{t("Навыки")}</Lbl>
        <div className="card">
          <button className="crow" id="libraryBtn" onClick={openLibrary}><span className="lead"><Icon n="puzzle" /></span>
            <span className="txt"><span>{t("Все навыки")}</span><small>{t("библиотека · {length} · группы и режимы", {length: (S.skills || []).length})}</small></span><span className="lead">›</span></button>
        </div>
        {inDashboard ? (
          <>
            <Lbl>{t("Папка новых проектов")}</Lbl>
            <div className="card settings-folder-card">
              <form className="settings-folder-form" onSubmit={(e) => void saveFolder(e)}>
                <label htmlFor="projectPath" className="sr-only">{t("Путь к папке")}</label>
                <input
                  id="projectPath"
                  value={folder}
                  placeholder={dashboardFolder}
                  onChange={(e) => { setFolder(e.target.value); if (folderError) setFolderError(""); }}
                />
                <button className="btn primary" disabled={folderBusy || !folder.trim() || folder.trim() === dashboardFolder}>
                  {t("Сохранить")}
                </button>
              </form>
              {folderError && <p className="error" role="alert">{folderError}</p>}
            </div>
          </>
        ) : (
          <>
            <Lbl>{t("Чаты")}</Lbl>
            {asking ? (
              <div className="card confirm" id="clearConfirm">
                <b>{t("Удалить {1} файла {name}?", {1: chats(here), name: S.doc.name})}</b>
                <small>{t("Вместе с историей сообщений. Правки на холсте останутся.")}</small>
                <div className="row"><span className="grow" /><button className="btn" onClick={() => setAsking(false)}>{t("Отмена")}</button>
                  <button className="btn danger solid" id="clearYes" onClick={clear}>{t("Удалить {1}", {1: chats(here)})}</button></div>
              </div>
            ) : (
              <div className="card">
                <div className="crow"><span className="txt"><span>{S.doc.name ? t("У этого файла {0}", {0: chats(here)}) : t("Файл не открыт")}</span><small>~/.local/state/figcraft-agent</small></span>
                  <button className="btn danger" id="clear" disabled={!here} onClick={() => setAsking(true)}>{t("Очистить")}</button></div>
              </div>
            )}
          </>
        )}
        <div className="caption" style={{padding: "0 4px"}}>{t("Агенты работают через свои CLI и ваши подписки — ключи не нужны. Чат продолжает сессию агента.")}</div>
      </div>
    </div>
  );
}
