// Full FigCraft Review Settings & Skill Library slide-over drawer accessible directly from the /projects dashboard.
import {useEffect, useLayoutEffect, useRef} from "react";
import {api, type ServerState} from "../api";
import {libraryBack} from "../actions";
import {t} from "../i18n";
import {attachLightDismissFallback, closeDialogSmooth} from "../lib/topLayer";
import {get, set, useApp} from "../store";
import {Library} from "./Library";
import {Settings} from "./Settings";
import {Viewer} from "./Viewer";

export function DashboardSettings({
  open,
  folder,
  onFolderSaved,
  onClose,
}: {
  open: boolean;
  folder: string;
  onFolderSaved: (folder: string) => void;
  onClose: () => void;
}) {
  const s = useApp((st) => [!!st.library, !!st.gallery]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    set({settingsOpen: true});
    api<ServerState>("/api/state").then((next) => {
      if (!active) return;
      const cur = get();
      const keptSkills = next.skills !== undefined ? next.skills : cur.S.skills;
      const mergedSettings = {
        ...next.settings,
        ...(cur.S.settings.agent ? {agent: cur.S.settings.agent, model: cur.S.settings.model} : {}),
      };
      set({
        S: {
          ...cur.S,
          ...next,
          settings: mergedSettings,
          ...(keptSkills !== undefined ? {skills: keptSkills} : {}),
        },
      });
    }).catch(() => { /* keep already-loaded dashboard models/skills */ });
    return () => { active = false; };
  }, [open]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.returnValue = "";
      dialog.showModal();
      bodyRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const requestClose = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) void closeDialogSmooth(dialog, "cancel");
    else onClose();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (get().gallery) {
        e.preventDefault();
        e.stopPropagation();
        set({gallery: null});
        return;
      }
      if (get().library) {
        e.preventDefault();
        e.stopPropagation();
        libraryBack();
      }
    };
    const onCancel = (e: Event) => {
      e.preventDefault();
      if (get().gallery) {
        set({gallery: null});
        return;
      }
      if (get().library) {
        libraryBack();
        return;
      }
      void closeDialogSmooth(dialog, "cancel");
    };
    const detachOutside = attachLightDismissFallback(dialog, () => {
      void closeDialogSmooth(dialog, "cancel");
    });
    dialog.addEventListener("keydown", onKeyDown, true);
    dialog.addEventListener("cancel", onCancel);
    return () => {
      dialog.removeEventListener("keydown", onKeyDown, true);
      dialog.removeEventListener("cancel", onCancel);
      detachOutside();
    };
  }, [open]);

  const handleClose = () => {
    if (dialogRef.current) dialogRef.current.returnValue = "";
    set({settingsOpen: false, library: null, gallery: null});
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      id="dashboardSettingsDrawer"
      className="dashboard-settings-drawer"
      aria-label={t("Настройки")}
      onClose={handleClose}
      {...({closedby: "any"} as Record<string, string>)}
    >
      {open && (
        <div ref={bodyRef} className="dashboard-settings-body" tabIndex={-1} style={{outline: "none"}}>
          <Settings
            hidden={s.library !== null}
            onClose={requestClose}
            dashboardFolder={folder}
            onFolderSaved={onFolderSaved}
            reloadOnLanguageChange
          />
          {s.library && <Library inDashboard />}
          <Viewer />
        </div>
      )}
    </dialog>
  );
}
