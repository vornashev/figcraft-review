// The window: the top bar, then the chat, the remarks, the settings or the skill library.
import {t} from "./i18n";
import {useEffect, useState} from "react";
import {closeMenu, handoff, navigateOut, newChat, onKey, remarkOrder, showRemarks, toast, toggleWorkspaceMode} from "./actions";
import {api, projectBase} from "./api";
import * as ed from "./composer";
import {plural} from "./lib/format";
import {shortcut} from "./lib/keyboard";
import {answered, PANEL_DEFAULT_W, PANEL_MAX_W, PANEL_MIN_W, remarksView, set, setSync, useApp, waiting} from "./store";
import {Icon} from "./components/bits";
import {Composer} from "./components/Composer";
import {ConfirmDialog, askConfirm} from "./components/ConfirmDialog";
import {LiveCanvas} from "./components/LiveCanvas";
import {Library} from "./components/Library";
import {Menus} from "./components/Menus";
import {Messages} from "./components/Messages";
import {RemarkTabs, Remarks} from "./components/Remarks";
import {ReleaseUpdate} from "./components/ReleaseUpdate";
import {Settings} from "./components/Settings";
import {Viewer} from "./components/Viewer";
import {DockCap, WorkspaceChrome} from "./components/WorkspaceChrome";

export function App() {
  const s = useApp(s => [
    s.settingsOpen, !!s.library, s.view, s.canvasOpen, s.S.doc.path,
    s.workspaceMode, s.panelSide, s.panelWidth, s.dockPeek, s.canvasInspector, s.chat?.title,
  ]);
  useEffect(() => {
    const click = (e: MouseEvent) => { if (!(e.target as Element).closest?.(".menu")) closeMenu(); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", click);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("click", click); };
  }, []);
  const rv = remarksView(s), chatView = !s.settingsOpen && !s.library && s.view === "chat";
  const showCanvas = s.canvasOpen && !!(projectBase || s.S.doc.path);
  const [canvasMounted, setCanvasMounted] = useState(showCanvas);
  const [resizing, setResizing] = useState(false);
  useEffect(() => { if (showCanvas) setCanvasMounted(true); }, [showCanvas]);

  const modalOpen = s.settingsOpen || !!s.library || rv;
  const dockActive = showCanvas && s.workspaceMode === "dock" && !modalOpen;
  const sideActive = showCanvas && !dockActive;

  const startResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !sideActive) return;
    e.preventDefault();
    const startX = e.clientX, startW = s.panelWidth, sign = s.panelSide === "left" ? 1 : -1;
    setResizing(true);
    const onMove = (ev: PointerEvent) => {
      const next = Math.max(PANEL_MIN_W, Math.min(PANEL_MAX_W, Math.round(startW + (ev.clientX - startX) * sign)));
      set({panelWidth: next});
    };
    const onUp = () => {
      setResizing(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const rootClass = showCanvas
    ? `review-workspace mode-${dockActive ? "dock" : "side"} side-${s.panelSide}${s.canvasInspector ? " inspector-on" : ""}${dockActive && s.dockPeek ? " dock-peek-open" : ""}${resizing ? " resizing" : ""}`
    : "chat-only";
  const rootStyle = showCanvas ? ({"--panel-w": `${s.panelWidth}px`} as React.CSSProperties) : undefined;
  const chatClass = `review-chat${dockActive ? " in-dock" : sideActive ? " in-side" : ""}`;

  return <div className={rootClass} style={rootStyle}>
    {canvasMounted && <LiveCanvas path={s.S.doc.path} hidden={!showCanvas} />}
    {showCanvas && <WorkspaceChrome />}
    <div className={chatClass}>
      {!dockActive && !s.settingsOpen && !s.library && <TopBar inWorkspace={showCanvas} />}
      {rv && <RemarkTabs />}
      <div id="banner"><Banner /></div>
      {chatView && !dockActive && <Messages />}
      {chatView && dockActive && s.dockPeek && (
        <div className="dock-peek" id="dockPeek">
          <div className="dock-peek-head">
            <b>{s.chat ? s.chat.title : t("Последний ответ")}</b>
            <span className="grow" />
            <button type="button" className="btn" onClick={toggleWorkspaceMode}>
              <Icon n="panelLeft" /><span>{t("Панель")}</span>
            </button>
            <button type="button" className="iconbtn" aria-label={t("Закрыть")} title={t("Закрыть")} onClick={() => set({dockPeek: false})}>
              <Icon n="close" />
            </button>
          </div>
          <Messages />
        </div>
      )}
      {rv && <>
        <Remarks />
        <RemarkKeys />
      </>}
      {s.settingsOpen && <Settings hidden={!!s.library} />}
      {s.library && <Library />}
      {/* the input stays mounted with a stable key: its text, chips and images survive side ↔ dock switches */}
      <div className={dockActive ? "agent-dock" : "composer-host"} id={dockActive ? "agentDock" : undefined} hidden={!chatView}>
        {dockActive && <DockCap />}
        <Composer key="composer" dock={dockActive} />
      </div>
      {sideActive && (
        <div
          className="panel-resize"
          role="separator"
          aria-orientation="vertical"
          aria-label={t("Изменить ширину панели")}
          title={t("Изменить ширину панели")}
          onPointerDown={startResize}
          onDoubleClick={() => set({panelWidth: PANEL_DEFAULT_W})}
        />
      )}
    </div>
    <Menus />
    <Viewer />
    <ConfirmDialog />
  </div>;
}

// T: what the keys do for the selected remark, and the way back to the chat
function RemarkKeys() {
  const s = useApp(s => [s.R]);
  const {order} = remarkOrder(s), r = order[Math.min(s.R.active, Math.max(order.length - 1, 0))];
  const pairs: [string, string][] = [["↑↓", t("выбрать")], ...(r?.status === "open" ? [["↵", t("исправить")]] as [string, string][]
    : r?.status === "question" ? [[`1–${Math.min(r.options.length, 9) || 1}`, t("ответить")]] as [string, string][]
    : r?.status === "review" ? [["A", t("принять")], ["R", t("вернуть")]] as [string, string][]
    : r?.status === "proposal" ? [["Y", t("да")], ["N", t("нет")]] as [string, string][] : []), ["Esc", t("к чату")]];
  return <div className="rfoot" id="rfoot">{order.length ? pairs.map(([k, v]) => [<kbd key={k}>{k}</kbd>, <span key={k + v} className="caption">{v}</span>])
    : [<kbd key="e">Esc</kbd>, <span key="c" className="caption">{t("к чату")}</span>]}</div>;
}

// The file on a quiet first line, the chat on the second; in embedded workspace mode,
// segmented Chat / Remarks tabs sit right in the floating panel header like pen.dev.
function TopBar({inWorkspace}: {inWorkspace: boolean}) {
  const s = useApp(s => [s.view, s.settingsOpen, !!s.library, s.R, s.menu, s.chat?.title, s.S.doc, s.canvasOpen, s.panelSide]);
  const rv = remarksView(s), n = waiting(s).length + answered(s).length;
  if (inWorkspace) {
    return (
      <div className="top top-panel" id="top">
        <div className="panel-tabs" role="group" aria-label="FigCraft Review">
          <button
            type="button"
            className={`panel-tab${!rv ? " on" : ""}`}
            aria-pressed={!rv}
            onClick={() => { setSync({view: "chat", menu: null}); ed.editor()?.focus(); }}
          >
            <Icon n="comment" />
            <span>{t("Чат")}</span>
          </button>
          <button
            type="button"
            className={`panel-tab${rv ? " on" : ""}`}
            aria-pressed={rv}
            onClick={showRemarks}
          >
            <span>{t("Замечания")}</span>
            {n > 0 && <span className="wait" id="badge" title={t("{n} ждёт ответа", {n})}>{n}</span>}
          </button>
        </div>
        {!rv ? (
          <button className={`chats compact${s.menu === "chats" ? " open" : ""}`} id="chatsBtn" title={t("Чаты и замечания файла")}
            onClick={(e) => { e.stopPropagation(); set({menu: s.menu === "chats" ? null : "chats", slash: null, mention: null}); }}>
            <b id="chatTitle">{s.chat ? s.chat.title : t("Новый чат")}</b>
            <Icon n="chevron" className="chev" />
          </button>
        ) : (
          <span className="grow" />
        )}
        <button className="btn primary" id="fixAll" hidden={!rv || !s.R.list.some((r) => r.status === "open")} onClick={() => handoff()}>{t("Исправить все")}</button>
        <button className="iconbtn" id="newBtn" title={t("Новый чат — {0}", {0: shortcut("N")})} aria-label={t("Новый чат")} hidden={rv} onClick={newChat}><Icon n="plus" /></button>
        <button
          className="iconbtn"
          id="panelSideBtn"
          title={s.panelSide === "left" ? t("Перенести панель направо") : t("Перенести панель налево")}
          aria-label={s.panelSide === "left" ? t("Перенести панель направо") : t("Перенести панель налево")}
          onClick={() => set({panelSide: s.panelSide === "left" ? "right" : "left"})}
        >
          <Icon n={s.panelSide === "left" ? "panelRight" : "panelLeft"} />
        </button>
        <button
          className="iconbtn"
          id="collapseDockBtn"
          title={t("Нижняя строка — {0}", {0: shortcut("J")})}
          aria-label={t("Свернуть в нижнюю строку")}
          onClick={toggleWorkspaceMode}
        >
          <Icon n="minimize" />
        </button>
      </div>
    );
  }
  return (
    <div className="top" id="top">
      <button className={`chats${s.menu === "chats" ? " open" : ""}`} id="chatsBtn" title={t("Чаты и замечания файла")}
        onClick={(e) => { e.stopPropagation(); set({menu: s.menu === "chats" ? null : "chats", slash: null, mention: null}); }}>
        <span className="lines">
          <small id="docName">{s.S.doc.name ? s.S.doc.name + (s.S.doc.path ? "" : t(" · не сохранён")) : projectBase ? "FigCraft Review" : t("FigCraft не открыт")}</small>
          <b id="chatTitle">{rv ? t("Замечания") : s.chat ? s.chat.title : t("Новый чат")}</b>
        </span>
        <span className="wait" id="badge" title={t("{n} ждёт ответа", {n})} hidden={!n || rv}>{n}</span>
        <Icon n="chevron" className="chev" />
      </button>
      <button className="btn primary" id="fixAll" hidden={!rv || !s.R.list.some((r) => r.status === "open")} onClick={() => handoff()}>{t("Исправить все")}</button>
      <a
        className="iconbtn"
        href="/projects"
        title={t("Проекты")}
        aria-label={t("Проекты")}
        onClick={(e) => {
          if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
            e.preventDefault();
            void navigateOut("/projects");
          }
        }}
      ><Icon n="file" /></a>
      <button className="iconbtn" id="canvasToggle" hidden={!s.S.doc.path && !s.canvasOpen} title={t("Холст FigCraft")}
        aria-label={t("Холст FigCraft")} aria-pressed={s.canvasOpen} onClick={() => void (async () => {
          if (s.canvasOpen && document.querySelector(".live-canvas[data-unsaved]")) {
            const choice = await askConfirm({
              title: t("Закрыть холст?"),
              body: t("На холсте есть несохранённые изменения. Закрыть встроенный холст?"),
              confirmLabel: t("Закрыть холст"),
              confirmTone: "danger",
              cancelLabel: t("Отмена"),
              icon: "alert",
            });
            if (choice !== "confirm") return;
          }
          set({canvasOpen: !s.canvasOpen, canvasLayers: []});
        })()}><Icon n="shape" /></button>
      <button className="iconbtn" id="newBtn" title={t("Новый чат — {0}", {0: shortcut("N")})} aria-label={t("Новый чат")} hidden={rv} onClick={newChat}><Icon n="plus" /></button>
      <button className="iconbtn" id="toSettings" title={`${t("Настройки")} — ${shortcut(",")}`} aria-label={t("Настройки")} hidden={rv}
        onClick={() => set({menu: null, settingsOpen: true})}><Icon n="gear" /></button>
    </div>
  );
}

// FigCraft doesn't answer: why, as the server sees it, and the button that fixes it (it starts FigCraft with its
// control port, closing first the one started without it).
function FigcraftDown({why, asks}: {why?: string | null; asks: boolean}) {
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const act = (action: string) => {
    setAsking(false);
    setBusy(action !== "download");
    api("/api/figcraft", {action}).catch((e) => toast(e.message, {tone: "danger"})).finally(() => setBusy(false));
  };
  const [title, text, button, action] = (({
    closed: [t("FigCraft не запущен"), t("Агентам нужен FigCraft с каналом управления — он откроется сам."), t("Запустить FigCraft"), "start"],
    nocontrol: [t("FigCraft запущен без канала управления"), t("Агенты не могут к нему подключиться. Перезапустите его с каналом."), t("Перезапустить"), "restart"],
    missing: [t("FigCraft не установлен"), t("Установите его, затем запустите отсюда."), t("Скачать FigCraft"), "download"],
  } as Record<string, string[]>)[why || ""]) || [t("FigCraft не отвечает"), t("Он занят или его окно скрыто: FigCraft до 0.17 отвечает, только пока окно видно.")];
  return (
    <div className="banner danger" data-figcraft={why || "quiet"}><i /><div><b>{title}</b>
      <span>{asking ? (asks ? t("FigCraft закроется. Если есть несохранённые изменения, он спросит, сохранить ли их.")
        : t("FigCraft закроется, несохранённые изменения пропадут. Сохраните файлы перед перезапуском.")) : text}</span>
      {button && <div className="row">
        {asking && <button className="btn" onClick={() => setAsking(false)}>{t("Отмена")}</button>}
        <button className="btn line" data-figcraft-act={action} disabled={busy}
          onClick={() => action === "restart" && !asking ? setAsking(true) : act(action)}>
          {busy ? (action === "restart" ? t("Перезапускаю…") : t("Запускаю…")) : asking ? t("Закрыть и перезапустить") : button}</button>
      </div>}
    </div></div>
  );
}

// What stays until it changes: under the bar, with the reason and what to do.
function Banner() {
  const s = useApp(s => [s.settingsOpen, s.S.doc, s.S.running, s.S.stale, s.S.figcraft, s.S.figcraftAsks, s.S.update]);
  if (s.settingsOpen) return null;
  const elsewhere = new Set(s.S.running.filter((r) => r.file && r.file !== s.S.doc.path).map((r) => r.file)).size;
  const b = (tone: string, title: string, text: string) => <div className={`banner ${tone}`}><i /><div><b>{title}</b><span>{text}</span></div></div>;
  if (s.S.stale || s.S.doc.error) return <FigcraftDown why={s.S.figcraft} asks={!!s.S.figcraftAsks} />;
  if (s.S.doc.name && !s.S.doc.path) return b("warn", t("Сохраните файл"), t("Чаты хранятся рядом с файлом — у несохранённого их негде держать."));
  if (elsewhere) return b("info", t("Агенты работают ещё в {0}", {0: plural(elsewhere, ["файле", "файлах", "файлах"])}), t("Откройте файл в FigCraft, чтобы увидеть чат. Когда закончат — придёт уведомление."));
  const up = s.S.update;
  if (up) return <ReleaseUpdate update={up} />;
  return null;
}
