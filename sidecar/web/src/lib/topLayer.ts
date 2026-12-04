// Helpers for native top-layer <dialog> and [popover] transitions and progressive-enhancement fallbacks.

let displayTransitionSupported: boolean | undefined;

export function canTransitionDisplay(): boolean {
  if (displayTransitionSupported !== undefined) return displayTransitionSupported;
  if (typeof window === "undefined" || !window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  void getComputedStyle(probe).display;
  probe.style.display = "none";
  displayTransitionSupported = getComputedStyle(probe).display === "block";
  probe.remove();
  return displayTransitionSupported;
}

export function supportsTopLayerExit(): boolean {
  return typeof window !== "undefined" && Boolean(window.CSS?.supports?.("overlay", "auto")) && canTransitionDisplay();
}

export async function closeDialogSmooth(dialog: HTMLDialogElement, returnValue?: string): Promise<void> {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations ? dialog.getAnimations({subtree: true}) : [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise<void>((resolve) => window.setTimeout(resolve, 400)),
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  if (dialog.open) dialog.close(returnValue);
}

// Mandatory light-dismiss fallback for browsers without native <dialog closedby="any"> support (e.g. Safari).
export function attachLightDismissFallback(dialog: HTMLDialogElement, onDismiss: () => void): () => void {
  if (typeof HTMLDialogElement === "undefined" || "closedBy" in HTMLDialogElement.prototype) {
    return () => {};
  }
  const outside = (e: PointerEvent) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  const onDown = (e: PointerEvent) => { pressedOutside = e.target === dialog && outside(e); };
  const onUp = (e: PointerEvent) => {
    if (pressedOutside && e.target === dialog && outside(e)) onDismiss();
    pressedOutside = false;
  };
  dialog.addEventListener("pointerdown", onDown);
  dialog.addEventListener("pointerup", onUp);
  return () => {
    dialog.removeEventListener("pointerdown", onDown);
    dialog.removeEventListener("pointerup", onUp);
  };
}

// Progressive-enhancement wrapper around document.startViewTransition() for smooth panel swaps.
let viewTransitionSeq = 0;

export function runViewTransition(update: () => void, onDone?: () => void): void {
  const seq = ++viewTransitionSeq;
  const finish = () => {
    if (onDone && seq === viewTransitionSeq) onDone();
  };
  const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = typeof document !== "undefined" ? (document as Document & {
    startViewTransition?: (cb: () => void) => {finished: Promise<void>; ready?: Promise<void>};
  }) : null;
  if (!doc?.startViewTransition || reduced) {
    update();
    if (onDone) requestAnimationFrame(finish);
    return;
  }
  try {
    const transition = doc.startViewTransition(() => {
      update();
    });
    transition.ready?.catch(() => {});
    transition.finished.then(finish, finish);
  } catch {
    update();
    if (onDone) requestAnimationFrame(finish);
  }
}

