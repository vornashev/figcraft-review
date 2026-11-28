import {useCallback, useEffect, useRef, useState} from "react";
import {api} from "../api";
import {lang, t} from "../i18n";
import {Icon, LoadingStatus, Mark} from "./bits";
import {ProjectComposer} from "./ProjectComposer";
import "./projects.css";

type Project = {key: string; name: string; path: string; opened: number | null; fromHistory?: boolean; available: boolean; preview: string | null};
type RecentChat = {id: string; title: string; path: string; agent?: string};
type Dashboard = {projects: Project[]; chats: RecentChat[]; folder: string; canvasAssets?: string[]};
type Panel = {kind: "open"; previous?: string} | {kind: "folder"};
const basename = (path: string) => path.split(/[\\/]/).pop();

function ProjectCard({project, eager, opening, onOpen, locate}: {
  project: Project; eager: boolean; opening: boolean; onOpen: () => void; locate: () => void;
}) {
  const [broken, setBroken] = useState("");
  const preview = project.preview && project.preview !== broken;
  const date = project.opened && new Date(project.opened * 1000);
  const content = <article>
    {opening ? <div className="dashboard-no-preview"><LoadingStatus /></div>
      : preview ? <img loading={eager ? "eager" : "lazy"} decoding="async" src={project.preview!} alt="" onError={() => setBroken(project.preview!)} />
      : <div className="dashboard-no-preview"><Icon n="file" /></div>}
    <h3><Icon n="file" /><span>{project.name}</span></h3>
    <p>{!project.available ? t("Указать новое расположение…") : date ?
      <time dateTime={date.toISOString()}>{t("Открыт {date}", {date: date.toLocaleString(lang, {dateStyle: "medium", timeStyle: "short"})})}</time>
      : project.fromHistory ? t("Из истории чатов") : t("Проект FigCraft")}</p>
  </article>;
  return project.available
    ? <a className="dashboard-card" title={project.path} href={'/p/' + project.key + '/'} onClick={e => {
        if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) onOpen();
      }}>{content}</a>
    : <div className="dashboard-card missing">{content}<button onClick={locate} aria-label={t("Указать новое расположение для {name}", {name: project.name})} /></div>;
}

function ProjectDialog({panel, folder, close, refresh}: {panel: Panel; folder: string; close: () => void; refresh: () => void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const settings = panel.kind === "folder";
  const [path, setPath] = useState(settings ? folder : ""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  useEffect(() => { ref.current?.showModal(); }, []);
  async function confirm(value: string) {
    setBusy(true); setError("");
    try {
      if (panel.kind === "folder") {
        await api("/api/projects/folder", {folder: value});
        refresh(); close();
      } else {
        const {url} = await api("/api/projects/open", {path: value, previous: panel.previous});
        if (url) location.assign(url);
      }
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  const title = settings ? t("Папка новых проектов") : panel.kind === "open" && panel.previous ? t("Найти перемещённый проект") : t("Открыть проект");
  return <dialog ref={ref} className="dashboard-dialog" aria-labelledby="project-dialog-title" onClose={close}>
    <header><h2 id="project-dialog-title">{title}</h2>
      <button className="iconbtn" aria-label={t("Закрыть")} onClick={close}><Icon n="close" /></button></header>
    {panel.kind === "open" && panel.previous && <p>{panel.previous}</p>}
    <form onSubmit={e => { e.preventDefault(); void confirm(path.trim()); }}>
      <label htmlFor="projectPath">{settings ? t("Путь к папке") : t("Файл проекта")}</label>
      <input id="projectPath" value={path} autoFocus onChange={e => setPath(e.target.value)} placeholder={settings ? folder : "…/design.figcraft"} />
      <div>{!settings && <button className="btn line" type="button" disabled={busy} onClick={() => void confirm("")}>{t("Выбрать файл…")}</button>}
        <button className="btn primary" disabled={busy || !path.trim()}>{settings ? t("Сохранить") : t("Открыть проект")}</button></div>
    </form>
    {busy && !settings && <p><LoadingStatus /></p>}
    {error && <p role="alert">{error}</p>}
  </dialog>;
}

export function Projects() {
  const [data, setData] = useState<Dashboard | null>(null), [error, setError] = useState("");
  const [panel, setPanel] = useState<Panel | null>(null), [showChats, setShowChats] = useState(false);
  const [opening, setOpening] = useState("");
  const refresh = useCallback(async () => {
    try { setData(await api("/api/dashboard")); setError(""); }
    catch (e) { setError((e as Error).message); }
  }, []);
  useEffect(() => {
    document.title = t("Проекты") + " · FigCraft Review";
    void refresh();
    const visible = () => { if (!document.hidden) void refresh(); };
    const returned = (event: PageTransitionEvent) => { if (event.persisted) location.reload(); };
    const timer = window.setInterval(visible, 15000);
    window.addEventListener("pageshow", returned);
    document.addEventListener("visibilitychange", visible);
    return () => { clearInterval(timer); window.removeEventListener("pageshow", returned); document.removeEventListener("visibilitychange", visible); };
  }, [refresh]);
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
  return <main className="review-dashboard">
    <header className="dashboard-bar">
      <div className="dashboard-brand"><span><Icon n="shape" /></span>FigCraft <b>Review</b></div>
      <div><a href="/" className="dashboard-desktop"><Icon n="comment" />{t("Чат настольного FigCraft")}</a>
        <button className="iconbtn" aria-label={t("Настройки")} title={t("Папка новых проектов")} disabled={!data}
          onClick={() => setPanel({kind: "folder"})}><Icon n="gear" /></button></div>
    </header>
    <div className="dashboard-stage"><ProjectComposer />
      <button className="dashboard-open" onClick={() => setPanel({kind: "open"})}><Icon n="folder" />{t("Открыть .figcraft")}</button></div>
    <div className="dashboard-library">
      <aside className="dashboard-chats" data-expanded={showChats}>
        <h2>{t("Недавние чаты")}</h2>
        <button className="dashboard-history-toggle" aria-controls="recent-chats" aria-expanded={showChats}
          onClick={() => setShowChats(!showChats)}>{t("Недавние чаты")}<Icon n="chevron" /></button>
        <div id="recent-chats">{data?.chats.map(chat => <button key={chat.id} className="dashboard-chat" onClick={() => void openChat(chat)}>
          {chat.agent ? <Mark id={chat.agent} /> : <Icon n="comment" />}<span className="dashboard-chat-title"><b>{chat.title}</b>
            <small>{opening === chat.id ? <LoadingStatus /> : basename(chat.path)}</small></span></button>)}
          {data && !data.chats.length && <p className="dashboard-muted">{t("Здесь появятся чаты проектов")}</p>}</div>
      </aside>
      <section className="dashboard-projects"><h2>{t("Недавние проекты")}</h2>
        {error && <p role="alert">{error} <button className="btn" onClick={() => void refresh()}>{t("Повторить")}</button></p>}
        {!data && !error && <p role="status">{t("Загрузка…")}</p>}
        {data && (data.projects.length ? <div className="dashboard-grid">{data.projects.map((project, index) =>
          <ProjectCard key={project.key} project={project} eager={index < 4} opening={opening === project.path}
            onOpen={() => setOpening(project.path)} locate={() => setPanel({kind: "open", previous: project.path})} />)}</div>
          : <div className="dashboard-empty"><Icon n="folder" /><h3>{t("Пока нет проектов")}</h3>
            <p>{t("Опишите первый макет выше или откройте файл .figcraft.")}</p></div>)}
      </section>
    </div>
    {panel && <ProjectDialog panel={panel} folder={data?.folder || ""} close={() => setPanel(null)} refresh={refresh} />}
  </main>;
}
