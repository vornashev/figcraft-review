// Reusable native <dialog> confirmation modal replacing browser-default window.confirm() and beforeunload prompts.
import {useEffect, useId, useLayoutEffect, useRef, useState} from "react";
import {t} from "../i18n";
import {attachLightDismissFallback, closeDialogSmooth} from "../lib/topLayer";
import {Icon} from "./bits";

export type ConfirmChoice = "confirm" | "secondary" | "cancel";

export type ConfirmRequest = {
  title: string;
  body: string;
  confirmLabel: string;
  confirmTone?: "primary" | "danger";
  secondaryLabel?: string;
  cancelLabel?: string;
  icon?: "alert" | "save" | "shape";
};

type Pending = {req: ConfirmRequest; resolve: (choice: ConfirmChoice) => void};

let current: Pending | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

export function askConfirm(req: ConfirmRequest): Promise<ConfirmChoice> {
  if (current) {
    current.resolve("cancel");
    current = null;
  }
  return new Promise<ConfirmChoice>((resolve) => {
    current = {req, resolve};
    notify();
  });
}

export function ConfirmDialog() {
  const [pending, setPending] = useState<Pending | null>(current);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const sync = () => setPending(current);
    listeners.add(sync);
    return () => { listeners.delete(sync); };
  }, []);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pending && !dialog.open) {
      dialog.returnValue = "";
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!pending && dialog.open) {
      dialog.close();
    }
  }, [pending]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !pending) return;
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
  }, [pending]);

  const finish = (choice: ConfirmChoice) => {
    const active = current;
    current = null;
    notify();
    active?.resolve(choice);
  };

  const onClose = () => {
    const dialog = dialogRef.current;
    const raw = dialog?.returnValue || "";
    if (dialog) dialog.returnValue = "";
    const choice: ConfirmChoice = raw === "confirm" || raw === "secondary" ? raw : "cancel";
    finish(choice);
  };

  const choose = (choice: ConfirmChoice) => {
    const dialog = dialogRef.current;
    if (dialog?.open) void closeDialogSmooth(dialog, choice);
    else finish(choice);
  };

  const req = pending?.req;

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={onClose}
      {...({closedby: "any"} as Record<string, string>)}
    >
      {req && (
        <div className="confirm-dialog-card">
          <header className="confirm-dialog-head">
            <span className={`confirm-dialog-ico${req.confirmTone === "danger" ? " danger" : ""}`} aria-hidden="true">
              <Icon n={req.icon || "alert"} />
            </span>
            <h1 id={titleId}>{req.title}</h1>
            <button
              type="button"
              className="iconbtn"
              aria-label={t("Закрыть")}
              onClick={() => choose("cancel")}
            >
              <Icon n="close" />
            </button>
          </header>
          <p id={descId} className="confirm-dialog-body">{req.body}</p>
          <form
            method="dialog"
            className="confirm-dialog-actions"
            onSubmit={(e) => {
              e.preventDefault();
              const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
              const val = submitter?.value;
              choose(val === "confirm" || val === "secondary" ? val : "cancel");
            }}
          >
            <button
              ref={cancelRef}
              type="submit"
              value="cancel"
              className="btn line"
              autoFocus
            >
              {req.cancelLabel || t("Отмена")}
            </button>
            {req.secondaryLabel && (
              <button
                type="submit"
                value="secondary"
                className="btn line"
              >
                {req.secondaryLabel}
              </button>
            )}
            <button
              type="submit"
              value="confirm"
              className={`btn ${req.confirmTone === "danger" ? "danger solid" : "primary"}`}
            >
              {req.confirmLabel}
            </button>
          </form>
        </div>
      )}
    </dialog>
  );
}
