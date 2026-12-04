// Floating pen.dev-inspired canvas overlays for embedded FigCraft: top pill bar,
// left vertical tool rail, bottom-right zoom pill, and the bottom-center agent dock header cap.
import {useEffect, useRef, useState} from "react";
import {projectBase} from "../api";
import * as A from "../actions";
import {setCanvasTool, toggleCanvasDevMode, triggerCanvasSave, zoomCanvas} from "../canvas";
import * as ed from "../composer";
import {t} from "../i18n";
import {clock, layerChip, plural} from "../lib/format";
import type {IconName} from "../lib/icons";
import {shortcut} from "../lib/keyboard";
import {answered, remarksView, running, set, setSync, useApp, waiting} from "../store";
import {Chip, Icon} from "./bits";
import {askConfirm} from "./ConfirmDialog";
import {AiStatusIcon, inferPhase} from "./primitives";

// Fallback roving tabindex for toolbars ONLY when native `focusgroup` is unsupported.
function useRovingToolbar(ref: React.RefObject<HTMLDivElement | null>, vertical: boolean) {
  useEffect(() => {
    if ("focusGroup" in HTMLElement.prototype) return;
    const bar = ref.current;
    if (!bar) return;
    const getItems = () => [...bar.querySelectorAll<HTMLButtonElement>("button:not([hidden])")];
    const items = getItems();
    items.forEach((b, i) => { b.tabIndex = i === 0 ? 0 : -1; });
    const onFocusIn = (e: FocusEvent) => {
      const list = getItems();
      const target = e.target as HTMLButtonElement | null;
      if (target && list.includes(target)) list.forEach((b) => { b.tabIndex = b === target ? 0 : -1; });
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const list = getItems();
      const i = list.indexOf(document.activeElement as HTMLButtonElement);
      if (i < 0 || !list.length) return;
      const rtl = !vertical && getComputedStyle(bar).direction === "rtl";
      const step = vertical
        ? (e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0)
        : (e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0);
      let next = -1;
      if (step) next = (i + step + list.length) % list.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = list.length - 1;
      if (next < 0) return;
      e.preventDefault();
      list.forEach((b, idx) => { b.tabIndex = idx === next ? 0 : -1; });
      list[next]?.focus();
    };
    bar.addEventListener("focusin", onFocusIn);
    bar.addEventListener("keydown", onKeyDown);
    return () => {
      bar.removeEventListener("focusin", onFocusIn);
      bar.removeEventListener("keydown", onKeyDown);
    };
  }, [ref, vertical]);
}

const TOOLS: {id: string; icon: IconName; label: () => string}[] = [
  {id: "move", icon: "pointer", label: () => t("Выделение (V)")},
  {id: "frame", icon: "frame", label: () => t("Фрейм (F)")},
  {id: "rectangle", icon: "square", label: () => t("Прямоугольник (R)")},
  {id: "ellipse", icon: "circle", label: () => t("Эллипс (O)")},
  {id: "pen", icon: "pen", label: () => t("Перо (P)")},
  {id: "text", icon: "text", label: () => t("Текст (T)")},
  {id: "hand", icon: "hand", label: () => t("Рука (H)")},
  {id: "comment", icon: "comment", label: () => t("Комментарий (C)")},
];

export function WorkspaceChrome() {
  const s = useApp(s => [
    s.workspaceMode, s.canvasInspector, s.canvasOpen, s.canvasDirty, s.canvasSaving, s.canvasConnected,
    s.canvasZoom, s.canvasTool, s.canvasDevMode, s.view, s.settingsOpen, !!s.library, s.R, s.S.doc,
    s.S.otherRunning, s.S.hostDirty,
  ]);
  const rv = remarksView(s);
  const waitN = waiting(s).length + answered(s).length;
  const otherRunning = s.S.otherRunning || [];
  const dirty = s.canvasDirty || Boolean(s.S.hostDirty);
  const cleanCanvas = !s.canvasInspector;
  const railRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  useRovingToolbar(railRef, true);
  useRovingToolbar(zoomRef, false);

  const inspectorTitle = s.canvasInspector
    ? t("Скрыть интерфейс FigCraft (чистый холст)")
    : t("Показать интерфейс FigCraft и правый инспектор");

  const closeCanvas = async () => {
    if (document.querySelector(".live-canvas[data-unsaved]")) {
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
    set({canvasOpen: false, canvasLayers: []});
  };

  const projectsTitle = otherRunning.length
    ? t("Проекты · работают агенты ({n}): {list}", {n: otherRunning.length, list: otherRunning.map((p) => p.name).join(", ")})
    : t("Проекты");

  const toggleRemarks = () => {
    if (rv) {
      setSync({view: "chat", settingsOpen: false, library: null, menu: null});
      ed.editor()?.focus();
    } else {
      A.showRemarks();
    }
  };

  const pct = s.canvasZoom ? Math.round(s.canvasZoom * 100) : 100;

  return (
    <>
      <header className="workspace-top" aria-label="FigCraft Review">
        <div className="wpill wpill-left">
          <button
            type="button"
            className="wpill-btn"
            id="workspaceModeBtn"
            aria-pressed={s.workspaceMode === "side"}
            title={s.workspaceMode === "side" ? t("Нижняя строка — {0}", {0: shortcut("J")}) : t("Боковая панель — {0}", {0: shortcut("J")})}
            onClick={A.toggleWorkspaceMode}
          >
            <Icon n={s.workspaceMode === "side" ? "panelBottom" : "panelLeft"} />
            <span>{t("Панель")}</span>
          </button>
          <span className="wpill-sep" aria-hidden="true" />
          <a
            className="wpill-btn"
            id="projectsLink"
            href="/projects"
            title={projectsTitle}
            aria-label={projectsTitle}
            onClick={(e) => {
              if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                void A.navigateOut("/projects");
              }
            }}
          >
            <Icon n="home" />
            <span className="wpill-hide-sm">{t("Проекты")}</span>
            {otherRunning.length > 0 && (
              <span className="wpill-live-badge" aria-hidden="true">
                <i className="wpill-live-dot" />
                {otherRunning.length}
              </span>
            )}
          </a>
          {!projectBase && (
            <>
              <span className="wpill-sep" aria-hidden="true" />
              <button
                type="button"
                className="wpill-btn"
                id="canvasToggle"
                aria-pressed={s.canvasOpen}
                title={t("Закрыть холст")}
                aria-label={t("Холст FigCraft")}
                onClick={() => void closeCanvas()}
              >
                <Icon n="shape" />
              </button>
            </>
          )}
        </div>

        <div className="wpill wpill-doc">
          <span className="wpill-doc-name" title={s.S.doc.path || s.S.doc.name || ""}>
            {dirty && <i className="unsaved-dot" title={t("Есть несохранённые изменения")} aria-label={t("Есть несохранённые изменения")} />}
            <span>{s.S.doc.name ? s.S.doc.name + (s.S.doc.path ? "" : t(" · не сохранён")) : projectBase ? "FigCraft Review" : t("FigCraft не открыт")}</span>
          </span>
          {projectBase && s.S.doc.path && (
            <>
              <span className="wpill-sep" aria-hidden="true" />
              <span className="canvas-file-tools">
                <button
                  type="button"
                  className={`wpill-btn wpill-save${dirty ? " dirty" : ""}`}
                  disabled={!s.canvasConnected || s.canvasSaving}
                  title={`${t("Сохранить проект")} — ${shortcut("S")}`}
                  onClick={() => void triggerCanvasSave()}
                >
                  <Icon n="save" />
                  <span>{t("Сохранить")}</span>
                </button>
              </span>
            </>
          )}
        </div>

        <div className="wpill wpill-right">
          <button
            type="button"
            className="wpill-btn"
            id="topRemarksBtn"
            aria-pressed={rv}
            title={t("Замечания")}
            onClick={toggleRemarks}
          >
            <Icon n="comment" />
            <span className="wpill-hide-sm">{t("Замечания")}</span>
            {waitN > 0 && <span className="wpill-badge" title={t("{n} ждёт ответа", {n: waitN})}>{waitN}</span>}
          </button>
          <span className="wpill-sep" aria-hidden="true" />
          <button
            type="button"
            className="wpill-btn"
            id="canvasInspectorBtn"
            aria-pressed={s.canvasInspector}
            title={inspectorTitle}
            onClick={() => set({canvasInspector: !s.canvasInspector})}
          >
            <Icon n="sliders" />
            <span className="wpill-hide-sm">{t("Инспектор")}</span>
          </button>
          <button
            type="button"
            className="wpill-btn icon-only"
            id="topSettingsBtn"
            aria-pressed={s.settingsOpen}
            title={`${t("Настройки")} — ${shortcut(",")}`}
            aria-label={t("Настройки")}
            onClick={() => set({menu: null, settingsOpen: !s.settingsOpen, library: null})}
          >
            <Icon n="gear" />
          </button>
        </div>
      </header>

      {cleanCanvas && (
        <div
          ref={railRef}
          className="tool-rail"
          role="toolbar"
          aria-orientation="vertical"
          aria-label={t("Инструменты холста")}
          aria-controls="projectCanvas"
          {...({focusgroup: "toolbar wrap block"} as Record<string, string>)}
        >
          <div className="tool-rail-group" role="group" aria-label={t("Инструменты холста")}>
            {TOOLS.map((tool) => {
              const label = tool.label();
              return (
                <button
                  key={tool.id}
                  type="button"
                  className="rail-btn"
                  data-tool={tool.id}
                  aria-pressed={s.canvasTool === tool.id}
                  aria-label={label}
                  title={label}
                  onClick={() => void setCanvasTool(tool.id)}
                >
                  <Icon n={tool.icon} />
                </button>
              );
            })}
          </div>
          <span className="rail-sep" role="separator" aria-orientation="horizontal" />
          <button
            type="button"
            className="rail-btn"
            data-tool="devmode"
            aria-pressed={s.canvasDevMode}
            aria-label={t("Режим разработчика (Shift+D)")}
            title={t("Режим разработчика (Shift+D)")}
            onClick={() => void toggleCanvasDevMode()}
          >
            <Icon n="code" />
          </button>
        </div>
      )}

      {cleanCanvas && (
        <div
          ref={zoomRef}
          className="zoom-pill"
          role="toolbar"
          aria-label={t("Масштаб холста")}
          aria-controls="projectCanvas"
          {...({focusgroup: "toolbar wrap"} as Record<string, string>)}
        >
          <button type="button" className="zoom-btn" aria-label={t("Уменьшить")} title={t("Уменьшить")} onClick={() => void zoomCanvas("out")}>
            <Icon n="minus" />
          </button>
          <button type="button" className="zoom-pct" title={t("Вписать в экран (Shift+1)")} onClick={() => void zoomCanvas("fit")}>
            {pct}%
          </button>
          <button type="button" className="zoom-btn" aria-label={t("Увеличить")} title={t("Увеличить")} onClick={() => void zoomCanvas("in")}>
            <Icon n="plus" />
          </button>
        </div>
      )}
    </>
  );
}

// Compact top strip of the bottom-center agent dock (pen.dev Image #2 style).
const dockStarted: Record<string, number> = {};
export function DockCap() {
  const s = useApp(s => [
    s.chat, s.S.running, s.menu, s.dockPeek, s.escArmed, s.draft,
    s.canvasOpen ? s.canvasLayers : s.S.selection, s.R,
  ]);
  const busy = running(s);
  const live = ed.suggested();
  const chatId = s.chat?.id || "";
  const [, tick] = useState(0);
  useEffect(() => {
    if (!busy || !chatId) return;
    dockStarted[chatId] ??= Date.now();
    const id = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => { window.clearInterval(id); delete dockStarted[chatId]; };
  }, [busy, chatId]);

  const activeMsgs = (s.chat?.messages || []).filter((m) => m.role === "assistant" && m.running);
  const stepsCount = activeMsgs.reduce((sum, m) => sum + (m.parts || []).filter((p) => p.kind === "step").length, 0);
  const latestStep = [...activeMsgs].reverse().flatMap((m) => (m.parts || []).filter((p) => p.kind === "step")).at(-1);
  const phase = inferPhase(latestStep && "label" in latestStep ? latestStep.label : undefined);
  const lanes = chatId ? s.S.running.filter((r) => r.chat === chatId && r.lane).length : 0;

  return (
    <div className="dock-cap" id="dockCap">
      <button
        type="button"
        className={`dock-cap-btn dock-peek-toggle${s.dockPeek ? " open" : ""}`}
        id="dockPeekBtn"
        aria-expanded={s.dockPeek}
        aria-label={s.dockPeek ? t("Скрыть шторку ответа") : t("Показать ход работы и ответ")}
        title={s.dockPeek ? t("Скрыть шторку ответа") : t("Показать ход работы и ответ")}
        onClick={() => set({dockPeek: !s.dockPeek})}
      >
        <Icon n="chevronUp" />
      </button>

      {busy ? (
        <button
          type="button"
          className="dock-cap-status"
          id="chatsBtn"
          aria-expanded={s.dockPeek}
          onClick={() => set({dockPeek: !s.dockPeek})}
        >
          <AiStatusIcon state={phase} size={13} />
          <span className="shimmer">
            {lanes ? t("Работают {0}", {0: plural(lanes, ["дорожка", "дорожки", "дорожек"])}) : t("Работает")}
            {" · "}
            {clock(((Date.now() - (dockStarted[chatId] || Date.now())) / 1000))}
            {stepsCount > 0 ? ` · ${plural(stepsCount, ["шаг", "шага", "шагов"])}` : ""}
          </span>
        </button>
      ) : (
        <button
          type="button"
          className={`dock-cap-btn dock-chat-trigger${s.menu === "chats" ? " open" : ""}`}
          id="chatsBtn"
          aria-expanded={s.menu === "chats"}
          title={t("Чаты и замечания файла")}
          onClick={(e) => { e.stopPropagation(); set({menu: s.menu === "chats" ? null : "chats", slash: null, mention: null}); }}
        >
          <span className="dock-dot" aria-hidden="true" />
          <b id="chatTitle">{s.chat ? s.chat.title : t("Новый чат")}</b>
          <Icon n="chevron" className="chev" />
        </button>
      )}

      {live.length > 0 && (
        <button
          type="button"
          className="dock-sel-chip"
          id="selectionSuggestion"
          title={t("Добавить выделенные слои в сообщение")}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => ed.insertSelection()}
        >
          <Chip c={layerChip(live[0])} />
          {live.length > 1 && <span className="dock-sel-more">+{live.length - 1}</span>}
          <kbd>Tab</kbd>
        </button>
      )}

      <span className="grow" />

      {busy ? (
        <button
          type="button"
          className={`stopbtn dock-stop${s.escArmed ? " armed" : ""}`}
          id="stopBtn"
          onClick={A.stop}
        >
          <i />{s.escArmed ? t("Esc ещё раз — остановить") : t("Остановить")}<kbd>Esc Esc</kbd>
        </button>
      ) : (
        <>
          <button
            type="button"
            className="dock-cap-btn"
            id="newBtn"
            title={t("Новый чат — {0}", {0: shortcut("N")})}
            onClick={A.newChat}
          >
            <Icon n="plus" />
            <span>{t("Новый чат")}</span>
          </button>
          <button
            type="button"
            className="dock-cap-btn icon-only"
            id="dockExpandBtn"
            title={t("Боковая панель — {0}", {0: shortcut("J")})}
            aria-label={t("Развернуть боковую панель")}
            onClick={A.toggleWorkspaceMode}
          >
            <Icon n="maximize" />
          </button>
        </>
      )}
    </div>
  );
}
