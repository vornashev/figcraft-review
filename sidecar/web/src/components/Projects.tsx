import {useCallback, useEffect, useId, useMemo, useRef, useState} from "react";
import {flushSync} from "react-dom";
import {api, type ServerState, type Skill} from "../api";
import {lang, t} from "../i18n";
import {clock, plural} from "../lib/format";
import {commandKey, shortcut} from "../lib/keyboard";
import {attachLightDismissFallback, closeDialogSmooth, runViewTransition} from "../lib/topLayer";
import {consumeLeftRunningNotice, showServerNotification, toast, type ServerNotification} from "../notifications";
import {set} from "../store";
import {Icon, LoadingStatus, Mark} from "./bits";
import {ConfirmDialog, askConfirm} from "./ConfirmDialog";
import {DashboardSettings} from "./DashboardSettings";
import {AiStatusIcon, inferPhase} from "./primitives";
import {ProjectComposer, restoreProjectDraftStyle, writeProjectDraftStyle} from "./ProjectComposer";
import {ProjectContextMenu, RenameProjectDialog, type ProjectAction, type ProjectMenuState, type ProjectMenuTarget} from "./ProjectContextMenu";
import {isGallerySkill, StyleGallery} from "./StyleGallery";
import "./projects.css";

type ActiveRun = {
  chat: string;
  title: string;
  agent: string;
  model?: string;
  started: number;
  steps: number;
  step: string;
  lanes: number;
};
type Project = {
  key: string; name: string; path: string; opened: number | null;
  fromHistory?: boolean; available: boolean; preview: string | null;
  active?: ActiveRun; unsaved?: boolean; archived?: boolean;
};
type RecentChat = {id: string; title: string; path: string; agent?: string; running?: boolean};
type Dashboard = {projects: Project[]; chats: RecentChat[]; folder: string; canvasAssets?: string[]; update?: ServerState["update"]};
type Panel = {kind: "open"; previous?: string};
const basename = (path: string) => path.split(/[\\/]/).pop();

function ProjectCard({
  project,
  eager,
  opening,
  now,
  menuOpen,
  onOpen,
  locate,
  onContextMenu,
  onMenuButton,
  onQuickAction,
}: {
  project: Project;
  eager: boolean;
  opening: boolean;
  now: number;
  menuOpen: boolean;
  onOpen: () => void;
  locate: () => void;
  onContextMenu: (e: React.MouseEvent, target: ProjectMenuTarget) => void;
  onMenuButton: (e: React.MouseEvent<HTMLButtonElement>, target: ProjectMenuTarget) => void;
  onQuickAction: (action: ProjectAction, target: ProjectMenuTarget) => void;
}) {
  const [broken, setBroken] = useState("");
  const preview = project.preview && project.preview !== broken;
  const date = project.opened && new Date(project.opened * 1000);
  const active = project.active;
  const elapsed = active ? Math.max(0, (now - active.started * 1000) / 1000) : 0;
  const phase = active ? inferPhase(active.step) : "thinking";
  const href = active
    ? "/p/" + project.key + "/?chat=" + encodeURIComponent(active.chat)
    : "/p/" + project.key + "/";

  const target: ProjectMenuTarget = {
    key: project.key,
    name: project.name,
    path: project.path,
    available: project.available,
    archived: project.archived,
    running: Boolean(active),
    href,
  };

  const content = <article>
    <div className="dashboard-preview-wrap">
      {opening ? <div className="dashboard-no-preview"><LoadingStatus /></div>
        : preview ? <img loading={eager ? "eager" : "lazy"} decoding="async" src={project.preview!} alt="" onError={() => setBroken(project.preview!)} />
        : <div className="dashboard-no-preview"><Icon n="file" /></div>}
      {active && (
        <>
          <span className="dashboard-live-pill" role="status">
            <AiStatusIcon state={phase} size={12} />
            <span className="shimmer">
              {active.lanes > 0
                ? t("Работают {0}", {0: plural(active.lanes, ["дорожка", "дорожки", "дорожек"])})
                : t("Агент работает")}
            </span>
            <span className="dashboard-live-time">{clock(elapsed)}</span>
          </span>
          <span className="dashboard-live-bar" aria-hidden="true" />
        </>
      )}
      {!active && project.unsaved && (
        <span className="dashboard-unsaved-pill" title={t("Есть несохранённые изменения")}>
          <i className="unsaved-dot" aria-hidden="true" />
          <span>{t("Не сохранён")}</span>
        </span>
      )}
    </div>
    <h3><Icon n="file" /><span>{project.name}</span></h3>
    {active ? (
      <p className="dashboard-card-activity" title={active.step || active.title || project.name}>
        {active.agent && <Mark id={active.agent} />}
        <span className="dashboard-card-step">{active.step || t("Думает…")}</span>
        {active.steps > 0 && (
          <span className="dashboard-card-steps">{plural(active.steps, ["шаг", "шага", "шагов"])}</span>
        )}
      </p>
    ) : (
      <p>{!project.available ? t("Указать новое расположение…") : date ?
        <time dateTime={date.toISOString()}>{t("Открыт {date}", {date: date.toLocaleString(lang, {dateStyle: "medium", timeStyle: "short"})})}</time>
        : project.fromHistory ? t("Из истории чатов") : t("Проект FigCraft")}</p>
    )}
  </article>;

  const cls = `dashboard-card${active ? " running" : ""}${project.archived ? " archived" : ""}${!project.available ? " missing" : ""}`;
  return (
    <div
      className={`dashboard-card-slot${menuOpen ? " menu-open" : ""}`}
      onContextMenu={(e) => {
        if (e.shiftKey) return;
        e.preventDefault();
        onContextMenu(e, target);
      }}
    >
      {project.available
        ? <a className={cls} data-running={active ? "true" : undefined} title={project.path} href={href} onClick={e => {
            if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) onOpen();
          }}>{content}</a>
        : <div className={cls}>{content}<button onClick={locate} aria-label={t("Указать новое расположение для {name}", {name: project.name})} /></div>}

      <div className="dashboard-card-actions" aria-label={t("Действия с проектом {name}", {name: project.name})}>
        <button
          type="button"
          className="card-act-btn card-act-hover"
          data-card-act={project.archived ? "unarchive" : "archive"}
          title={project.archived ? t("Вернуть из архива") : t("Архивировать")}
          aria-label={project.archived ? t("Вернуть из архива") : t("Архивировать")}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onQuickAction(project.archived ? "unarchive" : "archive", target);
          }}
        >
          <Icon n={project.archived ? "unarchive" : "archive"} />
        </button>
        <button
          type="button"
          className="card-act-btn card-act-hover danger"
          data-card-act="delete"
          disabled={Boolean(active)}
          title={active ? t("Остановите агента перед удалением") : t("Удалить проект")}
          aria-label={t("Удалить проект")}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onQuickAction("delete", target);
          }}
        >
          <Icon n="trash" />
        </button>
        <button
          type="button"
          className="card-act-btn card-act-more"
          data-card-menu={project.key}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          title={t("Действия с проектом")}
          aria-label={t("Действия с проектом {name}", {name: project.name})}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onMenuButton(e, target);
          }}
        >
          <Icon n="more" />
        </button>
      </div>
    </div>
  );
}

function ProjectDialog({panel, close}: {panel: Panel; close: () => void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [path, setPath] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.returnValue = "";
    dialog.showModal();
    const onCancel = (e: Event) => {
      e.preventDefault();
      void closeDialogSmooth(dialog, "cancel");
    };
    const detachOutside = attachLightDismissFallback(dialog, () => {
      void closeDialogSmooth(dialog, "cancel");
    });
    dialog.addEventListener("cancel", onCancel);
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      detachOutside();
    };
  }, []);
  const requestClose = () => {
    const dialog = ref.current;
    if (dialog?.open) void closeDialogSmooth(dialog, "cancel");
    else close();
  };
  async function confirm(value: string) {
    setBusy(true); setError("");
    try {
      const {url} = await api("/api/projects/open", {path: value, previous: panel.previous});
      if (url) location.assign(url);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  const title = panel.previous ? t("Найти перемещённый проект") : t("Открыть проект");
  return <dialog ref={ref} className="dashboard-dialog" aria-labelledby={titleId}
    onClose={() => { if (ref.current) ref.current.returnValue = ""; close(); }}
    {...({closedby: "any"} as Record<string, string>)}>
    <header><h1 id={titleId}>{title}</h1>
      <button type="button" className="iconbtn" aria-label={t("Закрыть")} onClick={requestClose}><Icon n="close" /></button></header>
    {panel.previous && <p>{panel.previous}</p>}
    <form onSubmit={e => { e.preventDefault(); void confirm(path.trim()); }}>
      <label htmlFor="projectPath">{t("Файл проекта")}</label>
      <input id="projectPath" value={path} autoFocus onChange={e => setPath(e.target.value)} placeholder="…/design.figcraft" />
      <div><button className="btn line" type="button" disabled={busy} onClick={() => void confirm("")}>{t("Выбрать файл…")}</button>
        <button className="btn primary" disabled={busy || !path.trim()}>{t("Открыть проект")}</button></div>
    </form>
    {busy && <p><LoadingStatus /></p>}
    {error && <p role="alert">{error}</p>}
  </dialog>;
}

export function Projects() {
  const [data, setData] = useState<Dashboard | null>(null), [error, setError] = useState("");
  const [panel, setPanel] = useState<Panel | null>(null), [showChats, setShowChats] = useState(false);
  const [opening, setOpening] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [styleOpen, setStyleOpen] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<string>(restoreProjectDraftStyle);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<ProjectMenuState | null>(null);
  const [renaming, setRenaming] = useState<ProjectMenuTarget | null>(null);

  const refresh = useCallback(async () => {
    try {
      const dashboard = await api<Dashboard>("/api/dashboard");
      setData(dashboard);
      set((s) => ({S: {...s.S, update: dashboard.update}}));
      setError("");
    }
    catch (e) { setError((e as Error).message); }
  }, []);

  useEffect(() => {
    let active = true;
    api<Skill[]>("/api/skills").then((list) => {
      if (!active || !Array.isArray(list)) return;
      setAllSkills(list);
      set((st) => ({S: {...st.S, skills: list}}));
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.title = t("Проекты") + " · FigCraft Review";
    consumeLeftRunningNotice();
    void refresh();
    const visible = () => { if (!document.hidden) void refresh(); };
    const returned = (event: PageTransitionEvent) => { if (event.persisted) location.reload(); };
    const timer = window.setInterval(visible, 15000);
    window.addEventListener("pageshow", returned);
    document.addEventListener("visibilitychange", visible);

    // Live SSE stream for active project agents and completion notifications.
    let closed = false;
    let reconnectTimer = 0;
    let stream: EventSource | null = null;
    const connectStream = () => {
      if (closed || typeof EventSource === "undefined") return;
      const es = new EventSource("/api/dashboard/events");
      stream = es;
      es.onerror = () => {
        es.onmessage = null;
        es.onerror = null;
        es.close();
        if (!closed) reconnectTimer = window.setTimeout(connectStream, 2500);
      };
      es.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as
            | {type: "activity"; active?: Record<string, ActiveRun>; unsaved?: string[]; runningChats?: string[]; refresh?: boolean}
            | {type: "notify"; notification?: ServerNotification};
          if (msg.type === "activity") {
            const activeMap = msg.active || {};
            const unsavedSet = new Set(msg.unsaved || []);
            const runningChatSet = new Set(msg.runningChats || []);
            setNow(Date.now());
            setData((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                projects: prev.projects.map((p) => ({
                  ...p,
                  active: activeMap[p.key],
                  unsaved: unsavedSet.has(p.key) || undefined,
                })),
                chats: prev.chats.map((c) => ({
                  ...c,
                  running: runningChatSet.has(c.id) || undefined,
                })),
              };
            });
            if (msg.refresh) void refresh();
          } else if (msg.type === "notify" && msg.notification) {
            showServerNotification(msg.notification);
            void refresh();
          }
        } catch { /* ignore malformed event */ }
      };
    };
    connectStream();

    return () => {
      closed = true;
      clearInterval(timer);
      clearTimeout(reconnectTimer);
      stream?.close();
      window.removeEventListener("pageshow", returned);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [refresh]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      if (commandKey(e) && !e.shiftKey && !e.altKey && (e.code === "Comma" || (!e.code && [",", "б"].includes(e.key)))) {
        e.preventDefault();
        setSettingsOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const gallerySkills = useMemo(() => allSkills.filter(isGallerySkill), [allSkills]);

  const updateSelectedStyle = useCallback((name: string) => {
    writeProjectDraftStyle(name);
    setSelectedStyle(name);
  }, []);

  const setStylePanel = useCallback((next: boolean) => {
    setCtxMenu(null);
    runViewTransition(
      () => flushSync(() => setStyleOpen(next)),
      () => {
        if (next) document.getElementById("styleGallerySearch")?.focus();
        else document.getElementById("styleBtn")?.focus();
      },
    );
  }, []);

  const {activeProjects, archivedProjects} = useMemo(() => {
    const all = data?.projects || [];
    const active: Project[] = [];
    const archived: Project[] = [];
    for (const p of all) {
      if (p.archived) archived.push(p);
      else active.push(p);
    }
    active.sort((a, b) => Number(Boolean(b.active)) - Number(Boolean(a.active)));
    archived.sort((a, b) => Number(Boolean(b.active)) - Number(Boolean(a.active)));
    return {activeProjects: active, archivedProjects: archived};
  }, [data?.projects]);

  useEffect(() => {
    if (showArchived && archivedProjects.length === 0) setShowArchived(false);
  }, [showArchived, archivedProjects.length]);

  const visibleProjects = showArchived ? archivedProjects : activeProjects;

  const runningCount = useMemo(
    () => (data?.projects || []).filter((p) => Boolean(p.active)).length,
    [data?.projects],
  );

  useEffect(() => {
    if (!runningCount) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [runningCount]);

  const canvasAssetsKey = data?.canvasAssets?.join("\n") || "";
  useEffect(() => {
    if (!canvasAssetsKey) return;
    for (const href of canvasAssetsKey.split("\n")) {
      if (!href || document.head.querySelector(`link[rel="prefetch"][href="${CSS.escape(href)}"]`)) continue;
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.href = href;
      document.head.appendChild(link);
    }
  }, [canvasAssetsKey]);

  async function openChat(chat: RecentChat) {
    setOpening(chat.id);
    try {
      const {url} = await api("/api/projects/open", {path: chat.path});
      location.assign(url + "?chat=" + encodeURIComponent(chat.id));
    } catch (e) { setOpening(""); setError((e as Error).message); }
  }

  const setProjectArchived = useCallback(async (target: ProjectMenuTarget, archived: boolean) => {
    try {
      await api("/api/projects/manage", {action: "archive", path: target.path, archived});
      await refresh();
      toast(
        archived ? t("Проект отправлен в архив") : t("Проект возвращён из архива"),
        {
          tone: "info",
          detail: target.name,
          action: [t("Вернуть"), () => { void setProjectArchived(target, !archived); }],
        },
      );
    } catch (e) {
      toast((e as Error).message, {tone: "danger"});
    }
  }, [refresh]);

  const forgetProject = useCallback(async (target: ProjectMenuTarget) => {
    try {
      await api("/api/projects/manage", {action: "forget", path: target.path});
      await refresh();
      toast(t("Проект убран из списка"), {tone: "info", detail: target.name});
    } catch (e) {
      toast((e as Error).message, {tone: "danger"});
    }
  }, [refresh]);

  const handleProjectAction = useCallback(async (action: ProjectAction, target: ProjectMenuTarget) => {
    if (action === "open") {
      setOpening(target.path);
      location.assign(target.href);
      return;
    }
    if (action === "open-tab") {
      window.open(target.href, "_blank", "noopener");
      return;
    }
    if (action === "locate") {
      setPanel({kind: "open", previous: target.path});
      return;
    }
    if (action === "rename") {
      setRenaming(target);
      return;
    }
    if (action === "archive" || action === "unarchive") {
      await setProjectArchived(target, action === "archive");
      return;
    }
    if (action === "forget") {
      await forgetProject(target);
      return;
    }
    if (action === "reveal") {
      try {
        await api("/api/projects/manage", {action: "reveal", path: target.path});
      } catch (e) {
        toast((e as Error).message, {tone: "danger"});
      }
      return;
    }
    if (action === "duplicate") {
      try {
        const res = await api<{name: string}>("/api/projects/manage", {action: "duplicate", path: target.path});
        await refresh();
        toast(t("Создана копия проекта"), {tone: "ok", detail: res.name});
      } catch (e) {
        toast((e as Error).message, {tone: "danger"});
      }
      return;
    }
    if (action === "delete") {
      const choice = await askConfirm({
        title: t("Удалить проект «{name}»?", {name: target.name}),
        body: t("Файл .figcraft будет перемещён в корзину (или удалён с диска). Можно также просто убрать его из списка."),
        confirmLabel: t("Удалить файл"),
        confirmTone: "danger",
        secondaryLabel: t("Убрать из списка"),
        cancelLabel: t("Отмена"),
        icon: "alert",
      });
      if (choice === "cancel") return;
      if (choice === "secondary") {
        await forgetProject(target);
        return;
      }
      try {
        const res = await api<{trashed?: boolean}>("/api/projects/manage", {action: "delete", path: target.path});
        await refresh();
        toast(res.trashed ? t("Проект перемещён в корзину") : t("Файл проекта удалён"), {tone: "ok", detail: target.name});
      } catch (e) {
        toast((e as Error).message, {tone: "danger"});
      }
    }
  }, [forgetProject, refresh, setProjectArchived]);

  return <>
    <header className="dashboard-bar">
      <div className="dashboard-brand"><span><Icon n="shape" /></span>FigCraft <b>Review</b></div>
      <div>
        <a href="/" className="dashboard-desktop"><Icon n="comment" />{t("Чат настольного FigCraft")}</a>
        <button
          type="button"
          id="dashboardSettingsBtn"
          className="iconbtn"
          aria-label={t("Настройки")}
          aria-haspopup="dialog"
          aria-expanded={settingsOpen}
          title={`${t("Настройки")} — ${shortcut(",")}`}
          onClick={() => setSettingsOpen(true)}
        >
          <Icon n="gear" />
        </button>
      </div>
    </header>

    <main className="review-dashboard">
    <div className={`dashboard-stage${styleOpen ? " style-open" : ""}`}>
      <ProjectComposer
        styles={gallerySkills}
        styleOpen={styleOpen}
        selectedStyle={selectedStyle}
        onToggleStyles={() => setStylePanel(!styleOpen)}
        onSelectedStyleChange={updateSelectedStyle}
      />
      {!styleOpen && <button className="dashboard-open" onClick={() => setPanel({kind: "open"})}><Icon n="folder" />{t("Открыть .figcraft")}</button>}
    </div>

    <div className="dashboard-lower">
      {styleOpen ? (
        <StyleGallery
          skills={allSkills}
          selected={selectedStyle}
          onSelect={updateSelectedStyle}
          onClose={() => setStylePanel(false)}
        />
      ) : (
        <div className="dashboard-library">
          <aside className="dashboard-chats" data-expanded={showChats}>
            <h2>{t("Недавние чаты")}</h2>
            <button className="dashboard-history-toggle" aria-controls="recent-chats" aria-expanded={showChats}
              onClick={() => setShowChats(!showChats)}>{t("Недавние чаты")}<Icon n="chevron" /></button>
            <div id="recent-chats">{data?.chats.map(chat => (
              <button key={chat.id} className={`dashboard-chat${chat.running ? " running" : ""}`} onClick={() => void openChat(chat)}>
                {chat.agent ? <Mark id={chat.agent} /> : <Icon n="comment" />}
                <span className="dashboard-chat-title">
                  <b>{chat.title}</b>
                  <small>
                    {opening === chat.id ? <LoadingStatus /> : chat.running ? (
                      <span className="dashboard-chat-live">
                        <i className="dashboard-chat-dot" aria-hidden="true" />
                        <span>{t("работает · ")}{basename(chat.path)}</span>
                      </span>
                    ) : basename(chat.path)}
                  </small>
                </span>
              </button>
            ))}
              {data && !data.chats.length && <p className="dashboard-muted">{t("Здесь появятся чаты проектов")}</p>}</div>
          </aside>
          <section className="dashboard-projects">
            <div className="dashboard-projects-head">
              <h2>{showArchived ? t("Архив проектов") : t("Недавние проекты")}</h2>
              {runningCount > 0 && (
                <span className="dashboard-active-count" role="status">
                  <AiStatusIcon state="thinking" size={12} />
                  <span>{t("Работает в {0}", {0: plural(runningCount, ["проекте", "проектах", "проектах"])})}</span>
                </span>
              )}
              {archivedProjects.length > 0 && (
                <div className="dashboard-view-tabs" role="tablist" aria-label={t("Фильтр проектов")}>
                  <button
                    type="button"
                    role="tab"
                    data-projects-tab="active"
                    aria-selected={!showArchived}
                    onClick={() => setShowArchived(false)}
                  >
                    <span>{t("Активные")}</span>
                    <small>{activeProjects.length}</small>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    data-projects-tab="archived"
                    aria-selected={showArchived}
                    onClick={() => setShowArchived(true)}
                  >
                    <Icon n="archive" />
                    <span>{t("Архив")}</span>
                    <small>{archivedProjects.length}</small>
                  </button>
                </div>
              )}
            </div>
            {error && <p role="alert">{error} <button className="btn" onClick={() => void refresh()}>{t("Повторить")}</button></p>}
            {!data && !error && <p role="status">{t("Загрузка…")}</p>}
            {data && (visibleProjects.length ? <div className="dashboard-grid">{visibleProjects.map((project, index) =>
              <ProjectCard
                key={project.key}
                project={project}
                eager={index < 4}
                opening={opening === project.path}
                now={now}
                menuOpen={ctxMenu?.project.key === project.key}
                onOpen={() => setOpening(project.path)}
                locate={() => setPanel({kind: "open", previous: project.path})}
                onContextMenu={(e, target) => setCtxMenu({project: target, x: e.clientX, y: e.clientY, source: "context"})}
                onMenuButton={(e, target) => {
                  if (ctxMenu?.project.key === target.key && ctxMenu.source === "button") {
                    setCtxMenu(null);
                    return;
                  }
                  const rect = e.currentTarget.getBoundingClientRect();
                  setCtxMenu({project: target, x: rect.right, y: rect.bottom + 6, source: "button", trigger: e.currentTarget});
                }}
                onQuickAction={(act, target) => { void handleProjectAction(act, target); }}
              />)}</div>
              : <div className="dashboard-empty">
                  <Icon n={showArchived ? "archive" : "folder"} />
                  <h3>{showArchived ? t("В архиве пусто") : t("Пока нет проектов")}</h3>
                  <p>{showArchived
                    ? t("Архивные проекты появятся здесь.")
                    : t("Опишите первый макет выше или откройте файл .figcraft.")}</p>
                </div>)}
          </section>
        </div>
      )}
    </div>

    {panel && <ProjectDialog panel={panel} close={() => setPanel(null)} />}
    {renaming && (
      <RenameProjectDialog
        project={renaming}
        onSubmit={async (newName) => {
          const res = await api<{name: string}>("/api/projects/manage", {action: "rename", path: renaming.path, name: newName});
          await refresh();
          toast(t("Проект переименован"), {tone: "ok", detail: res.name});
        }}
        onClose={() => setRenaming(null)}
      />
    )}
    <ProjectContextMenu
      state={ctxMenu}
      onAction={(act, target) => { void handleProjectAction(act, target); }}
      onClose={() => setCtxMenu(null)}
    />
    <DashboardSettings
      open={settingsOpen}
      folder={data?.folder || ""}
      onFolderSaved={(folder) => setData((prev) => prev ? {...prev, folder} : prev)}
      onClose={() => setSettingsOpen(false)}
    />
    <ConfirmDialog />
  </main>
  </>;
}
