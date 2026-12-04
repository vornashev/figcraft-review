// Top-layer project context menu (ПКМ + card ⋯ trigger) and rename modal dialog.
import {useEffect, useId, useLayoutEffect, useRef, useState} from "react";
import {t} from "../i18n";
import {attachLightDismissFallback, closeDialogSmooth} from "../lib/topLayer";
import type {IconName} from "../lib/icons";
import {Icon} from "./bits";

export type ProjectAction =
  | "open"
  | "open-tab"
  | "rename"
  | "duplicate"
  | "reveal"
  | "locate"
  | "archive"
  | "unarchive"
  | "forget"
  | "delete";

export type ProjectMenuTarget = {
  key: string;
  name: string;
  path: string;
  available: boolean;
  archived?: boolean;
  running?: boolean;
  href: string;
};

export type ProjectMenuState = {
  project: ProjectMenuTarget;
  x: number;
  y: number;
  source: "context" | "button";
  trigger?: HTMLElement | null;
};

function supportsPopover(): boolean {
  return typeof HTMLElement !== "undefined" && Object.hasOwn(HTMLElement.prototype, "popover");
}

export function ProjectContextMenu({
  state,
  onAction,
  onClose,
}: {
  state: ProjectMenuState | null;
  onAction: (action: ProjectAction, project: ProjectMenuTarget) => void;
  onClose: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    const anchor = anchorRef.current;
    if (!menu || !anchor) return;
    if (!state) {
      if (supportsPopover()) {
        try { if (menu.matches(":popover-open")) (menu as HTMLElement & {hidePopover(): void}).hidePopover(); } catch { /* already hidden */ }
      }
      menu.classList.remove("open");
      return;
    }

    const useAnchor = typeof CSS !== "undefined" && CSS.supports("anchor-name: --a") && supportsPopover();
    if (useAnchor) {
      menu.style.removeProperty("left");
      menu.style.removeProperty("top");
      menu.style.removeProperty("right");
      menu.style.removeProperty("bottom");
      menu.setAttribute("data-source", state.source);
      if (state.source === "context") {
        anchor.style.left = `${state.x}px`;
        anchor.style.top = `${state.y}px`;
        try {
          (menu as HTMLElement & {showPopover(opts?: {source?: Element}): void}).showPopover({source: anchor});
        } catch {
          try { (menu as HTMLElement & {showPopover(): void}).showPopover(); } catch { /* ignore */ }
        }
      } else {
        const src = state.trigger && state.trigger.isConnected ? state.trigger : anchor;
        if (src === anchor) {
          anchor.style.left = `${state.x}px`;
          anchor.style.top = `${state.y}px`;
        }
        try {
          (menu as HTMLElement & {showPopover(opts?: {source?: Element}): void}).showPopover({source: src});
        } catch {
          try { (menu as HTMLElement & {showPopover(): void}).showPopover(); } catch { /* ignore */ }
        }
      }
    } else {
      if (supportsPopover()) {
        try { if (!menu.matches(":popover-open")) (menu as HTMLElement & {showPopover(): void}).showPopover(); } catch { /* ignore */ }
      } else {
        menu.classList.add("open");
      }
      const rect = menu.getBoundingClientRect();
      const mw = rect.width || 228;
      const mh = rect.height || 280;
      const pad = 10;
      const left = Math.max(pad, Math.min(state.source === "button" ? state.x - mw : state.x, window.innerWidth - mw - pad));
      const top = Math.max(pad, Math.min(state.y, window.innerHeight - mh - pad));
      menu.style.left = `${Math.round(left)}px`;
      menu.style.top = `${Math.round(top)}px`;
    }

    const first = menu.querySelector<HTMLButtonElement>("button:not(:disabled)");
    first?.focus();
  }, [state]);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu || !state) return;
    const onToggle = (e: Event) => {
      const te = e as ToggleEvent;
      if (te.newState === "closed") onClose();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!supportsPopover() && !menu.contains(e.target as Node)) onClose();
    };
    const onScroll = () => onClose();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        state.trigger?.focus();
        return;
      }
      const items = [...menu.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement as HTMLButtonElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        items[items.length - 1]?.focus();
      }
    };
    menu.addEventListener("toggle", onToggle);
    menu.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      menu.removeEventListener("toggle", onToggle);
      menu.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [state, onClose]);

  const project = state?.project;
  const run = (action: ProjectAction) => {
    if (!project) return;
    onClose();
    onAction(action, project);
  };

  type Entry = {kind: "item"; action: ProjectAction; icon: IconName; label: string; danger?: boolean; disabled?: boolean; title?: string}
    | {kind: "sep"};

  const items: Entry[] = project ? [
    ...(project.available ? [
      {kind: "item", action: "open", icon: "file", label: t("Открыть")},
      {kind: "item", action: "open-tab", icon: "external", label: t("Открыть в новой вкладке")},
      {kind: "sep"},
      {kind: "item", action: "rename", icon: "edit", label: t("Переименовать…"), disabled: project.running, title: project.running ? t("Остановите агента перед переименованием") : undefined},
      {kind: "item", action: "duplicate", icon: "duplicate", label: t("Дублировать")},
      {kind: "item", action: "reveal", icon: "folder", label: t("Показать в папке")},
    ] as Entry[] : [
      {kind: "item", action: "locate", icon: "folder", label: t("Указать новое расположение…")},
    ] as Entry[]),
    {kind: "sep"},
    project.archived
      ? {kind: "item", action: "unarchive", icon: "unarchive", label: t("Вернуть из архива")}
      : {kind: "item", action: "archive", icon: "archive", label: t("Архивировать")},
    {kind: "item", action: "forget", icon: "close", label: t("Убрать из списка")},
    {kind: "item", action: "delete", icon: "trash", label: t("Удалить файл…"), danger: true, disabled: project.running, title: project.running ? t("Остановите агента перед удалением") : undefined},
  ] : [];

  return (
    <>
      <span ref={anchorRef} className="menu-anchor" aria-hidden="true" />
      <div
        ref={menuRef}
        id="projectContextMenu"
        className="project-ctx-menu"
        role="menu"
        aria-label={project ? t("Действия с проектом {name}", {name: project.name}) : t("Действия с проектом")}
        {...({popover: "auto"} as Record<string, string>)}
      >
        {project && (
          <div className="project-ctx-list" {...({focusgroup: "menu nomemory"} as Record<string, string>)}>
            <div className="project-ctx-head" title={project.path}>{project.name}</div>
            {items.map((item, i) =>
              item.kind === "sep" ? (
                <div key={`sep-${i}`} className="project-ctx-sep" role="separator" />
              ) : (
                <button
                  key={item.action}
                  type="button"
                  role="menuitem"
                  data-project-act={item.action}
                  className={`project-ctx-item${item.danger ? " danger" : ""}`}
                  disabled={item.disabled}
                  title={item.title}
                  onClick={() => run(item.action)}
                >
                  <Icon n={item.icon} />
                  <span>{item.label}</span>
                </button>
              ),
            )}
          </div>
        )}
      </div>
    </>
  );
}

export function RenameProjectDialog({
  project,
  onSubmit,
  onClose,
}: {
  project: ProjectMenuTarget;
  onSubmit: (name: string) => Promise<void>;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const stem = project.name.toLowerCase().endsWith(".figcraft") ? project.name.slice(0, -9) : project.name;
  const [name, setName] = useState(stem);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.returnValue = "";
    dialog.showModal();
    inputRef.current?.focus();
    inputRef.current?.select();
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
    else onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      await onSubmit(name.trim());
      requestClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={ref}
      className="dashboard-dialog"
      aria-labelledby={titleId}
      onClose={() => { if (ref.current) ref.current.returnValue = ""; onClose(); }}
      {...({closedby: "any"} as Record<string, string>)}
    >
      <header>
        <h1 id={titleId}>{t("Переименовать проект")}</h1>
        <button type="button" className="iconbtn" aria-label={t("Закрыть")} onClick={requestClose}>
          <Icon n="close" />
        </button>
      </header>
      <form onSubmit={(e) => void handleSubmit(e)}>
        <label htmlFor="renameProjectInput">{t("Новое название")}</label>
        <input
          ref={inputRef}
          id="renameProjectInput"
          value={name}
          autoFocus
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => { setName(e.target.value); if (error) setError(""); }}
        />
        <div>
          <button type="button" className="btn line" disabled={busy} onClick={requestClose}>{t("Отмена")}</button>
          <button type="submit" className="btn primary" disabled={busy || !name.trim() || name.trim() === stem}>
            {t("Переименовать")}
          </button>
        </div>
      </form>
      {error && <p role="alert">{error}</p>}
    </dialog>
  );
}
