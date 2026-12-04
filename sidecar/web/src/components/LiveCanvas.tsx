// Each canvas joins its document as a guest and keeps its own page and selection.
import {useEffect, useRef, useState} from "react";
import {api, projectBase, type Layer} from "../api";
import {t} from "../i18n";
import {commandKey} from "../lib/keyboard";
import {get, set, useApp} from "../store";

import {canvasControl, isNavigationAllowed, measureCanvasTabBar, registerCanvasSave, registerCanvasSaveWaiter, syncCanvasChrome, syncCanvasTheme, type View, type Peers} from "../canvas";
import {focusAgentInput, toast, toggleWorkspaceMode} from "../actions";
import {LoadingStatus} from "./bits";
import {askConfirm} from "./ConfirmDialog";

function download(name: string, bytes: ArrayBuffer) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([bytes]));
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function LiveCanvas({path = "", hidden = false}: {path?: string; hidden?: boolean}) {
  const layout = useApp(s => [s.workspaceMode, s.canvasInspector, s.canvasTabBarH]);
  const frame = useRef<HTMLIFrameElement>(null);
  const [invite, setInvite] = useState("");
  const [status, setStatus] = useState(t("Подключение холста…"));
  const [attempt, retry] = useState(0);
  const [iframeKey, setIframeKey] = useState(0);
  const [failed, setFailed] = useState(false);

  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [live, setLive] = useState(false);
  const [webgl, setWebgl] = useState(() => {
    if (new URLSearchParams(location.search).has("webgl")) return true;
    try { return sessionStorage.getItem("figcraft.compatRenderer") === "webgl"; } catch { return false; }
  });
  const connected = useRef(false);
  const [rendererTimeout, setRendererTimeout] = useState(false);
  const documentName = useRef("");
  const pending = useRef(Promise.resolve());
  const wake = useRef<() => void>(() => {});
  const startupError = useRef("");
  const hiddenRef = useRef(hidden);
  const inviteRef = useRef(invite);
  const pathRef = useRef(path);
  const lastActivity = useRef(Date.now());
  const zoomEvents = useRef(0);
  inviteRef.current = invite;
  pathRef.current = path;

  useEffect(() => {
    set({canvasDirty: dirty, canvasSaving: busy, canvasSaveFailed: saveFailed, canvasConnected: live && !status});
  }, [dirty, busy, saveFailed, live, status]);

  useEffect(() => {
    if (!live || hidden) return;
    void syncCanvasChrome(layout.workspaceMode, layout.canvasInspector);
  }, [live, hidden, layout.workspaceMode, layout.canvasInspector]);

  // Keep the active session alive while toggled hidden on the same file,
  // but avoid fetching a new file's invite until the canvas is visible again.
  const [activePath, setActivePath] = useState(hidden ? "" : path);
  useEffect(() => {
    if (!hidden) setActivePath(path);
    else if (path !== activePath) setActivePath("");
  }, [path, hidden, activePath]);

  useEffect(() => {
    hiddenRef.current = hidden;
    if (!hidden) {
      lastActivity.current = Date.now();
      wake.current();
    }
  }, [hidden]);

  const guard = dirty || busy || saveFailed;
  async function restart(compatibility = false) {
    if (guard) {
      const choice = await askConfirm({
        title: t("Перезагрузить холст?"),
        body: t("На холсте есть несохранённые изменения. Переподключение заново загрузит документ с хоста."),
        confirmLabel: t("Перезагрузить"),
        confirmTone: "danger",
        cancelLabel: t("Отмена"),
        icon: "alert",
      });
      if (choice !== "confirm") return;
    }
    set({canvasLayers: []});
    setInvite("");
    if (compatibility) setWebgl(true);
    setIframeKey(n => n + 1);
    retry(n => n + 1);
  }
  useEffect(() => {
    if (!rendererTimeout || webgl || guard || connected.current) return;
    setInvite("");
    setWebgl(true);
    setIframeKey(n => n + 1);
    retry(n => n + 1);
  }, [rendererTimeout, webgl, guard]);

  // Only guard unload while a save upload is actively in flight or local edits haven't synced to the live host.
  // Once connected, ProjectApp keeps both running agents and unsaved edits alive across navigation to /projects.
  const unloadGuard = busy || (dirty && !live);
  useEffect(() => {
    if (!unloadGuard) return;
    function warn(event: BeforeUnloadEvent) {
      if (isNavigationAllowed()) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unloadGuard]);

  async function save() {
    try {
      const fc = canvasControl(), peers = await fc?.execute("collab.peers");
      if (!fc || peers?.status !== "live" || peers.url !== inviteRef.current) throw new Error(t("Холст не подключён"));
      // The web editor delivers the native save as bytes through its host bridge.
      const result = await fc.request("ui.menu.invoke", {id: "file.saveAs"});
      if (result.lastError) throw new Error(result.lastError);
    } catch (err) { toast(String(err), {tone: "danger"}); }
  }
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    registerCanvasSave(() => saveRef.current());
    registerCanvasSaveWaiter(() => pending.current);
    return () => {
      registerCanvasSave(null);
      registerCanvasSaveWaiter(null);
      set({canvasDirty: false, canvasSaving: false, canvasSaveFailed: false, canvasConnected: false, canvasZoom: null});
    };
  }, []);

  const mountFrame = !!(projectBase || activePath);

  // Forward workspace shortcuts even when keyboard focus is inside the FigCraft iframe.
  useEffect(() => {
    if (!mountFrame) return;
    const iframe = frame.current;
    if (!iframe) return;
    const onIframeKey = (event: KeyboardEvent) => {
      if (!commandKey(event) || event.shiftKey || event.altKey) return;
      if (event.code === "KeyJ") { event.preventDefault(); event.stopImmediatePropagation(); toggleWorkspaceMode(); }
      else if (event.code === "KeyK") { event.preventDefault(); event.stopImmediatePropagation(); focusAgentInput(); }
    };
    const attach = () => iframe.contentWindow?.addEventListener("keydown", onIframeKey, true);
    const detach = () => iframe.contentWindow?.removeEventListener("keydown", onIframeKey, true);
    iframe.addEventListener("load", attach);
    attach();
    return () => { iframe.removeEventListener("load", attach); detach(); };
  }, [mountFrame, iframeKey]);

  // Track user activity inside the iframe to allow idle polling backoff.
  useEffect(() => {
    if (!mountFrame) return;
    const iframe = frame.current;
    if (!iframe) return;
    let inputFrame = 0;
    const zoomChanged = (event: Event) => {
      const zoom: unknown = (event as CustomEvent).detail;
      if (typeof zoom !== "number" || !Number.isFinite(zoom) || zoom <= 0) return;
      zoomEvents.current++;
      if (zoom !== get().canvasZoom) set({canvasZoom: zoom});
    };
    const bump = () => {
      lastActivity.current = Date.now();
    };
    const wheel = () => {
      bump();
      if (!hiddenRef.current) wake.current();
    };
    const selectionInput = () => {
      bump();
      if (hiddenRef.current || inputFrame) return;
      // FigCraft consumes input inside the canvas and applies it in its render loop.
      inputFrame = requestAnimationFrame(() => {
        inputFrame = 0;
        wake.current();
      });
    };
    const attach = () => {
      const win = iframe.contentWindow;
      if (!win) return;
      win.addEventListener("pointerup", selectionInput, {capture: true, passive: true});
      win.addEventListener("keyup", selectionInput, {capture: true, passive: true});
      win.addEventListener("wheel", wheel, {passive: true});
      win.addEventListener("figcraft:zoom", zoomChanged);
    };
    const detach = () => {
      cancelAnimationFrame(inputFrame);
      const win = iframe.contentWindow;
      if (!win) return;
      win.removeEventListener("pointerup", selectionInput, true);
      win.removeEventListener("keyup", selectionInput, true);
      win.removeEventListener("wheel", wheel);
      win.removeEventListener("figcraft:zoom", zoomChanged);
    };
    iframe.addEventListener("load", attach);
    attach();
    return () => {
      iframe.removeEventListener("load", attach);
      detach();
    };
  }, [mountFrame, iframeKey]);

  useEffect(() => {
    if (!projectBase) return;
    const iframe = frame.current;
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.code === "KeyS") {
        event.preventDefault(); event.stopImmediatePropagation(); void save();
      }
    }
    async function receive(event: MessageEvent) {
      if (event.origin === "null" || event.origin !== location.origin || event.source !== iframe?.contentWindow) return;
      const message = event.data;
      if (message?.type === "figcraft:ready") { lastActivity.current = Date.now(); wake.current(); return; }
      if (message?.type === "figcraft:failed") {
        startupError.current = String(message.error || t("Холст не загрузился"));
        setStatus(startupError.current); setFailed(true); setRendererTimeout(true);
        return;
      }
      if (message?.type === "figcraft:dirty" && typeof message.dirty === "boolean") {
        setDirty(message.dirty);
        return;
      }
      if (message?.type !== "figcraft:save" || typeof message.name !== "string" || !(message.bytes instanceof ArrayBuffer)) return;
      // A guest may call its document by its design title instead of its disk filename.
      const currentPath = pathRef.current;
      const names = [currentPath.split(/[\\/]/).pop(), get().S.doc.name + ".figcraft", documentName.current + ".figcraft"];
      if (names.includes(message.name)) {
        setBusy(true);
        const job = pending.current.then(async () => {
          const peers = await canvasControl()?.execute("collab.peers");
          if (peers?.url !== inviteRef.current) {
            // A different document open in the editor still exports under its own name.
            download(message.name, message.bytes);
            return;
          }
          if (peers.status !== "live") throw new Error(t("Холст не подключён"));
          await api("/api/project/save", message.bytes);
          setSaveFailed(false);
          setDirty(false);
          toast(t("Проект сохранён"), {tone: "ok"});
        }).catch(err => { setSaveFailed(true); toast(String(err), {tone: "danger"}); });
        pending.current = job;
        await job;
        if (pending.current === job) setBusy(false);
        return;
      }
      download(message.name, message.bytes);
    }
    const onMessage = (e: MessageEvent) => { void receive(e).catch(err => toast(String(err), {tone: "danger"})); };
    window.addEventListener("message", onMessage);
    const attach = () => iframe?.contentWindow?.addEventListener("keydown", shortcut, true);
    window.addEventListener("keydown", shortcut, true);
    iframe?.addEventListener("load", attach);
    attach();
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("keydown", shortcut, true);
      iframe?.removeEventListener("load", attach);
      iframe?.contentWindow?.removeEventListener("keydown", shortcut, true);
    };
  }, [iframeKey]);

  useEffect(() => {
    if (!activePath) {
      connected.current = false;
      setLive(false);
      setInvite("");
      setDirty(false);
      setSaveFailed(false);
      set({canvasLayers: [], canvasZoom: null});
      return;
    }
    let active = true;
    startupError.current = "";
    connected.current = false;
    setLive(false);
    setRendererTimeout(false);
    setInvite("");
    setDirty(false);
    setSaveFailed(false);
    setFailed(false);
    setStatus(t("Подключение холста…"));
    api<{url: string}>("/api/live-canvas", {path: activePath}).then(({url}) => {
      if (active) setInvite(url);
    }).catch((err) => {
      if (active) { setStatus(err.message); setFailed(true); }
    });
    return () => { active = false; };
  }, [activePath, attempt]);

  useEffect(() => {
    if (!invite) return;
    let active = true, timer = 0;
    const started = Date.now();
    let session: number | undefined;
    let peers: Peers | undefined;
    let liveDocument: number | undefined;
    let peersAt = 0, layersAt = 0, viewAt = 0, selection = "";
    let polling = false, wakePending = false;
    let restored = false, previousView = "";
    const key = projectBase + "/viewport";
    const update = (layers: Layer[]) => {
      if (active && get().S.doc.path === activePath && JSON.stringify(layers) !== JSON.stringify(get().canvasLayers))
        set({canvasLayers: layers});
    };
    async function poll() {
      clearTimeout(timer);
      if (polling || !active || document.hidden || hiddenRef.current || startupError.current) return;
      polling = true;
      wakePending = false;
      try {
        const fc = canvasControl();
        if (!fc) {
          if (Date.now() - started > 15000) throw new Error(t("Холст не загрузился"));
        } else {
          if (session === undefined) session = (await fc.execute("collab.join", {link: invite})).session;
          if (!peers || Date.now() - peersAt >= 3000 || peers.status !== "live" || peers.url !== invite) {
            peers = await fc.execute("collab.peers");
            peersAt = Date.now();
          }
          if (peers.status === "live" && peers.url === invite) {
            const doc = await fc.request("document.inspect", {depth: 0, fields: []});
            if (!active) return;
            if (liveDocument !== undefined && doc.id !== liveDocument) {
              peers = await fc.execute("collab.peers");
              if (peers.status !== "live" || peers.url !== invite) throw new Error(t("Холст не подключён"));
            }
            liveDocument = doc.id;
            documentName.current = doc.name;
            if (projectBase) {
              if (!restored) {
                restored = true;
                try {
                  const v = JSON.parse(localStorage.getItem(key) || "null") as (View & {page: number}) | null;
                  if (v && doc.pages.some(p => p.id === v.page) && [v.zoom, v.cx, v.cy].every(Number.isFinite)) {
                    if (doc.currentPage !== v.page) await fc.execute("page.select", {id: v.page});
                    await fc.execute("view.set", {zoom: v.zoom, cx: v.cx, cy: v.cy});
                    doc.currentPage = v.page;
                  }
                } catch { /* Old or unavailable storage. */ }
              }
            }
            const ids = doc.selection.slice(0, 6);
            const keyIds = ids.join(",");
            const layersCleared = ids.length > 0 && get().canvasLayers.length === 0;
            if (keyIds !== selection || layersCleared || Date.now() - layersAt >= 10000) {
              const layers = await Promise.all(ids.map(async id => {
                const node = await fc.request("node.get", {id, depth: 0, fields: ["name", "type", "width", "height"]});
                return {id, name: node.name, type: node.type, size: Math.round(node.width) + "×" + Math.round(node.height)};
              }));
              update(layers);
              selection = keyIds;
              layersAt = Date.now();
            }
            if (Date.now() - viewAt >= 4000) {
              const observed = zoomEvents.current;
              const {zoom, cx, cy} = await fc.execute("view.get");
              if (active && observed === zoomEvents.current && Number.isFinite(zoom) && zoom !== get().canvasZoom) set({canvasZoom: zoom});
              if (projectBase) {
                const view = JSON.stringify({page: doc.currentPage, zoom, cx, cy});
                if (active && view !== previousView) {
                  try { localStorage.setItem(key, view); } catch { /* Private browsing. */ }
                  previousView = view;
                }
              }
              viewAt = Date.now();
            }
            if (active && doc.currentPage !== get().canvasPage) set({canvasPage: doc.currentPage});
            if (active && !startupError.current) {
              if (!connected.current) {
                if (webgl) {
                  try { sessionStorage.setItem("figcraft.compatRenderer", "webgl"); } catch { /* Private browsing. */ }
                }
                connected.current = true;
                setLive(true);
                const st = get();
                void syncCanvasChrome(st.workspaceMode, st.canvasInspector, fc);
                void syncCanvasTheme(fc);
                void measureCanvasTabBar(fc);
              }
              setStatus(""); setFailed(false);
            }
          } else {
            layersAt = 0;
            update([]);
            if (active) {
              const joined = peers.sessions.find(s => s.session === session);
              setStatus(joined?.reason || t("Подключение холста…"));
              setFailed(joined?.status === "failed" || Date.now() - started > 15000);
            }
          }
        }
      } catch (err) {
        peers = undefined; layersAt = 0;
        update([]);
        if (active) {
          setStatus(String(err)); setFailed(true);
          if (!document.hidden && !hiddenRef.current && (!canvasControl() || String(err).includes("did not answer"))) setRendererTimeout(true);
        }
      }
      polling = false;
      if (active && !document.hidden && !hiddenRef.current && !startupError.current) {
        const connecting = !connected.current || peers?.status !== "live";
        const busyNow = Date.now() - lastActivity.current < 5000 || get().S.running.length > 0;
        const delay = wakePending ? 0 : connecting ? 100 : busyNow ? 450 : 2000;
        timer = window.setTimeout(poll, delay);
      }
    }
    wake.current = () => {
      if (polling) wakePending = true;
      else void poll();
    };
    document.addEventListener("visibilitychange", poll);
    void poll();
    return () => {
      active = false;
      clearTimeout(timer);
      wake.current = () => {};
      document.removeEventListener("visibilitychange", poll);
      if (session !== undefined) {
        const leaving = session;
        void canvasControl()?.execute("collab.leave", {session: leaving}).catch(() => {});
      }
    };
  }, [invite, activePath, iframeKey]);

  return <section className="live-canvas" hidden={hidden} aria-label={t("Холст FigCraft")} data-unsaved={guard || undefined}
    style={{"--fc-tabbar-h": `${layout.canvasTabBarH}px`} as React.CSSProperties}>
    {mountFrame && <iframe key={iframeKey} id="projectCanvas" data-invite={invite || undefined} ref={frame} title={t("Холст FigCraft")} src={"/figcraft-web/?control" + (webgl ? "&webgl" : "") + (projectBase ? "&host=parent" : "")} />}
    {status && <div className="live-status">
      {failed ? <><span role="status">{status}</span>
        <button className="btn" onClick={() => void restart()}>{t("Повторить")}</button>
        {(projectBase || invite) && !webgl && <button className="btn" onClick={() => void restart(true)}>WebGL2</button>}</>
        : <LoadingStatus label={path ? status : undefined} />}
    </div>}
  </section>;
}
