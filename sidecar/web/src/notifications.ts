// Non-default top-layer toast notification system shared across the workspace and /projects dashboard.
import {t} from "./i18n";

export type ToastTone = "info" | "ok" | "warn" | "danger";

export type ToastOptions = {
  tone?: ToastTone;
  detail?: string;
  action?: [string, () => void];
  duration?: number;
  persistent?: boolean;
  id?: string;
};

export type ServerNotification = {
  id: string;
  tone: ToastTone;
  title: string;
  body: string;
  detail?: string;
  projectKey?: string | null;
  chatId?: string;
  agent?: string;
  url?: string | null;
};

type QueuedToast = {text: string; opts: ToastOptions};

const MAX_TOASTS = 4;
const TOAST_SVG: Record<ToastTone, string> = {
  ok: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17.5 19 7"/></svg>',
  danger: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/></svg>',
  warn: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/></svg>',
  info: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4m0-3h.01"/></svg>',
};
const CLOSE_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

const deferred: QueuedToast[] = [];
const seenIds = new Set<string>();
let modalHooked: HTMLDialogElement | null = null;
let priorFocus: HTMLElement | null = null;

function supportsPopover(): boolean {
  return typeof HTMLElement !== "undefined" && Object.hasOwn(HTMLElement.prototype, "popover");
}

function ensureLiveRegion(): HTMLElement {
  let region = document.getElementById("toastLive");
  if (!region) {
    const label = Object.assign(document.createElement("p"), {
      id: "toastLiveLabel",
      className: "sr-only",
      textContent: t("Уведомления"),
    });
    region = Object.assign(document.createElement("div"), {
      id: "toastLive",
      className: "sr-only",
    });
    region.setAttribute("aria-live", "polite");
    region.setAttribute("aria-atomic", "true");
    document.body.append(label, region);
  }
  return region;
}

function announce(text: string, hasAction: boolean, urgent: boolean) {
  const full = hasAction ? `${text}. ${t("Доступны действия")}` : text;
  const doc = document as Document & {ariaNotify?: (message: string, options?: {priority?: "normal" | "high"}) => void};
  if (typeof doc.ariaNotify === "function") {
    try {
      doc.ariaNotify(full, {priority: urgent ? "high" : "normal"});
      return;
    } catch { /* fall through to live region */ }
  }
  const region = ensureLiveRegion();
  region.setAttribute("aria-live", urgent ? "assertive" : "polite");
  region.textContent = "";
  window.setTimeout(() => { region.textContent = full; }, 20);
}

function ensureContainer(): HTMLElement {
  let box = document.getElementById("toasts");
  if (!box) {
    box = document.createElement("div");
    box.id = "toasts";
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", t("Уведомления"));
    if (supportsPopover()) {
      box.setAttribute("popover", "manual");
    }
    box.addEventListener("focusin", (e) => {
      const from = (e as FocusEvent).relatedTarget;
      if (from instanceof HTMLElement && !box!.contains(from)) {
        priorFocus = from;
      }
    });
    document.body.append(box);
  }
  return box;
}

function showHost(box: HTMLElement) {
  if (!supportsPopover()) {
    box.classList.add("open");
    return;
  }
  try {
    if (!box.matches(":popover-open")) (box as HTMLElement & {showPopover(): void}).showPopover();
  } catch {
    box.classList.add("open");
  }
}

function syncHostEmpty(box: HTMLElement) {
  if (box.querySelector(".toast:not([data-leaving])")) return;
  if (box.children.length > 0) return;
  if (supportsPopover()) {
    try {
      if (box.matches(":popover-open")) (box as HTMLElement & {hidePopover(): void}).hidePopover();
    } catch { /* already closed */ }
  }
  box.classList.remove("open");
}

function openModal(): HTMLDialogElement | null {
  try {
    return document.querySelector<HTMLDialogElement>("dialog:modal");
  } catch {
    return document.querySelector<HTMLDialogElement>("dialog[open]");
  }
}

function flushDeferred() {
  modalHooked = null;
  if (openModal()) {
    hookModal(openModal()!);
    return;
  }
  const batch = deferred.splice(0, deferred.length);
  for (const item of batch) renderToast(item.text, item.opts);
}

function hookModal(dialog: HTMLDialogElement) {
  if (modalHooked === dialog) return;
  modalHooked = dialog;
  dialog.addEventListener("close", flushDeferred, {once: true});
}

function removeToastNode(el: HTMLElement, box: HTMLElement, restoreFocus: boolean) {
  if (!el.isConnected || el.dataset.leaving === "true") return;
  el.dataset.leaving = "true";

  const hadFocus = restoreFocus && el.contains(document.activeElement);
  const siblings = [...box.querySelectorAll<HTMLElement>(".toast:not([data-leaving])")];

  const finish = () => {
    if (el.isConnected) el.remove();
    if (hadFocus) {
      const next = siblings.find((n) => n.isConnected && n !== el);
      const target = next?.querySelector<HTMLElement>("button") || (priorFocus?.isConnected ? priorFocus : null);
      target?.focus();
    }
    syncHostEmpty(box);
  };

  const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    finish();
  } else {
    window.setTimeout(finish, 170);
  }
}

function renderToast(text: string, opts: ToastOptions) {
  const {tone = "info", detail, action, persistent = false} = opts;
  const duration = opts.duration ?? (action ? 6500 : tone === "danger" ? 6000 : 4200);
  const box = ensureContainer();

  // Deduplicate if an explicit id is already visible.
  if (opts.id) {
    const existing = box.querySelector<HTMLElement>(`.toast[data-toast-id="${CSS.escape(opts.id)}"]`);
    if (existing) existing.remove();
  }

  // Cap stack size by dismissing the oldest non-focused toast.
  const active = [...box.querySelectorAll<HTMLElement>(".toast:not([data-leaving])")];
  if (active.length >= MAX_TOASTS) {
    const victim = active.find((n) => !n.contains(document.activeElement)) || active[0];
    if (victim) removeToastNode(victim, box, false);
  }

  const el = document.createElement("div");
  el.className = `toast ${tone}`;
  el.setAttribute("role", "status");
  if (opts.id) el.dataset.toastId = opts.id;
  if (!persistent) el.style.setProperty("--toast-dur", `${duration}ms`);

  const ico = document.createElement("span");
  ico.className = "toast-ico";
  ico.setAttribute("aria-hidden", "true");
  ico.innerHTML = TOAST_SVG[tone];

  const copy = document.createElement("div");
  copy.className = "grow toast-copy";
  if (detail) {
    const titleEl = document.createElement("strong");
    titleEl.className = "toast-title";
    titleEl.textContent = text;
    const detailEl = document.createElement("span");
    detailEl.className = "toast-detail";
    detailEl.textContent = detail;
    copy.append(titleEl, detailEl);
  } else {
    copy.textContent = text;
  }

  el.append(ico, copy);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let remaining = duration;
  let startedAt = Date.now();
  let paused = false;

  const dismiss = (restoreFocus: boolean) => {
    clearTimeout(timer);
    removeToastNode(el, box, restoreFocus);
  };

  // Action button stays BEFORE the close button so `.toast button` / `:last-child button` selects the primary action.
  if (action) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toast-act";
    btn.textContent = action[0];
    btn.onclick = () => {
      clearTimeout(timer);
      el.remove();
      syncHostEmpty(box);
      action[1]();
    };
    el.append(btn);
  }

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "toast-close";
  closeBtn.setAttribute("aria-label", t("Закрыть уведомление"));
  closeBtn.title = t("Закрыть");
  closeBtn.innerHTML = CLOSE_SVG;
  closeBtn.onclick = () => dismiss(true);
  el.append(closeBtn);

  if (!persistent) {
    const bar = document.createElement("span");
    bar.className = "toast-bar";
    bar.setAttribute("aria-hidden", "true");
    el.append(bar);

    const schedule = (ms: number) => {
      clearTimeout(timer);
      startedAt = Date.now();
      timer = setTimeout(() => {
        if (el.contains(document.activeElement)) return;
        dismiss(false);
      }, Math.max(200, ms));
    };

    const pause = () => {
      if (paused) return;
      paused = true;
      remaining = Math.max(0, remaining - (Date.now() - startedAt));
      clearTimeout(timer);
    };

    const resume = () => {
      if (!paused) return;
      if (el.matches(":hover") || el.contains(document.activeElement)) return;
      paused = false;
      schedule(remaining);
    };

    el.addEventListener("pointerenter", pause);
    el.addEventListener("pointerleave", resume);
    el.addEventListener("focusin", pause);
    el.addEventListener("focusout", () => window.setTimeout(resume, 0));
    schedule(duration);
  }

  // Position below header / banner on narrow viewports where toasts span the width.
  const banner = document.getElementById("banner");
  const topOffset = Math.max(54, Math.round((banner?.getBoundingClientRect().bottom || 48) + 8));
  box.style.setProperty("--toast-top", `${topOffset}px`);

  box.append(el);
  showHost(box);
  announce(detail ? `${text}: ${detail}` : text, Boolean(action), tone === "danger");
}

export function toast(text: string, opts: ToastOptions = {}) {
  const modal = openModal();
  if (modal) {
    deferred.push({text, opts});
    hookModal(modal);
    return;
  }
  renderToast(text, opts);
}

export function showServerNotification(
  note: ServerNotification,
  opts: {currentProjectKey?: string | null; currentChatId?: string | null; onNavigate?: (url: string) => void} = {},
) {
  if (!note || !note.id) return;
  if (seenIds.has(note.id)) return;
  seenIds.add(note.id);
  if (seenIds.size > 100) {
    const first = seenIds.values().next().value;
    if (first) seenIds.delete(first);
  }

  // Skip when the designer is already visibly watching the exact same project & chat.
  const watchingHere =
    !document.hidden &&
    Boolean(opts.currentProjectKey) &&
    opts.currentProjectKey === note.projectKey &&
    (!note.chatId || opts.currentChatId === note.chatId);
  if (watchingHere) return;

  const detail = note.detail ? `${note.body} — ${note.detail}` : note.body;
  const canOpen = Boolean(note.url) && opts.currentProjectKey !== note.projectKey;
  const navigate = opts.onNavigate || ((url: string) => location.assign(url));

  toast(note.title, {
    id: `srv-${note.id}`,
    tone: note.tone || "ok",
    detail,
    duration: note.tone === "danger" ? 9000 : 7500,
    ...(canOpen ? {action: [t("Открыть"), () => navigate(note.url!)]} : {}),
  });
}

const HANDOFF_KEY = "figcraft.review.leftRunning";

export function markLeftRunningProject(name: string) {
  try {
    sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({name, at: Date.now()}));
  } catch { /* private browsing */ }
}

export function consumeLeftRunningNotice() {
  try {
    const raw = sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return;
    sessionStorage.removeItem(HANDOFF_KEY);
    const parsed = JSON.parse(raw) as {name?: string; at?: number};
    if (!parsed?.name || (parsed.at && Date.now() - parsed.at > 15000)) return;
    toast(t("Агент продолжает работу"), {
      tone: "info",
      detail: t("«{name}» работает в фоне — можно запустить ещё один проект.", {name: parsed.name}),
      duration: 5000,
    });
  } catch { /* ignore storage errors */ }
}
