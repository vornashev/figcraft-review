import {t} from "./i18n";
import {toast} from "./actions";
import type {Layer} from "./api";
import {set, type WorkspaceMode} from "./store";

type Tree = {id: number; children?: Tree[]};
type Doc = {id?: number; name: string; currentPage: number; pages: Tree[]; selection: number[]};
export type View = {cx: number; cy: number; zoom: number; ui_hidden?: boolean; ui_minimized?: boolean};
export type Peers = {status: string; url?: string; sessions: {session: number; status: string; reason?: string}[]};
export type PageControl = {
  execute(command: "collab.join", params: {link: string}): Promise<{session: number}>;
  execute(command: "collab.peers"): Promise<Peers>;
  execute(command: "view.get"): Promise<View>;
  request(method: "ui.menu.invoke", params: {id: string}): Promise<{lastError?: string}>;
  request(method: "ui.inspect", params: object): Promise<{canvas?: {rect?: [number, number, number, number]}}>;
  execute(command: string, params?: object): Promise<unknown>;
  request(method: "document.inspect", params: object): Promise<Doc>;
  request(method: "node.get", params: object): Promise<Tree & Layer & {width: number; height: number}>;
};

export function canvasControl() {
  const frame = document.querySelector<HTMLIFrameElement>("#projectCanvas");
  return (frame?.contentWindow as (Window & {figcraft?: PageControl}) | null)?.figcraft;
}

let saveHandler: (() => Promise<void>) | null = null;
let saveWaiter: (() => Promise<void>) | null = null;
let navigationAllowed = false;
export function registerCanvasSave(fn: (() => Promise<void>) | null) { saveHandler = fn; }
export function triggerCanvasSave() { return saveHandler?.(); }
export function registerCanvasSaveWaiter(fn: (() => Promise<void>) | null) { saveWaiter = fn; }
export function waitForCanvasSave() { return saveWaiter ? saveWaiter() : Promise.resolve(); }
export function allowNavigation() { navigationAllowed = true; }
export function isNavigationAllowed() { return navigationAllowed; }

export function desiredCanvasChrome(_mode: WorkspaceMode, inspector: boolean) {
  // In FigCraft: view.toggleUi {on: true} hides all canvas chrome (ui_hidden=true);
  // view.minimize {on: true} collapses sidebars and shows the right Design panel only when a layer is selected.
  return inspector ? {uiHidden: false, uiMinimized: true} : {uiHidden: true, uiMinimized: true};
}

export async function measureCanvasTabBar(fc = canvasControl()) {
  if (!fc) return;
  try {
    const info = await fc.request("ui.inspect", {});
    const top = info?.canvas?.rect?.[1];
    if (typeof top === "number" && Number.isFinite(top) && top >= 0 && top <= 120) {
      set({canvasTabBarH: Math.round(top)});
    }
  } catch { /* fallback keeps default 40px */ }
}

export async function syncCanvasChrome(mode: WorkspaceMode, inspector: boolean, fc = canvasControl()) {
  if (!fc) return;
  const {uiHidden, uiMinimized} = desiredCanvasChrome(mode, inspector);
  try {
    await fc.execute("view.minimize", {on: uiMinimized});
    await fc.execute("view.toggleUi", {on: uiHidden});
  } catch { /* canvas still starting or disconnected */ }
}

export async function syncCanvasTheme(fc = canvasControl()) {
  if (!fc) return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content;
  const command = meta === "dark" ? "view.themeDark" : meta === "light" ? "view.themeLight" : "view.themeSystem";
  try { await fc.execute(command); } catch { /* older canvas or disconnected */ }
}

export async function setCanvasTool(tool: string) {
  const fc = canvasControl();
  set({canvasTool: tool});
  if (!fc) return;
  try {
    await fc.execute("tool.set", {tool});
    document.querySelector<HTMLIFrameElement>("#projectCanvas")?.contentWindow?.focus();
  } catch (err) { toast((err as Error).message, {tone: "danger"}); }
}

export async function toggleCanvasDevMode() {
  const fc = canvasControl();
  if (!fc) return;
  try {
    await fc.execute("view.devMode");
    set((s) => ({canvasDevMode: !s.canvasDevMode}));
  } catch (err) { toast((err as Error).message, {tone: "danger"}); }
}

export async function zoomCanvas(kind: "in" | "out" | "fit" | "100") {
  const fc = canvasControl();
  if (!fc) return;
  const cmd = kind === "in" ? "view.zoomIn" : kind === "out" ? "view.zoomOut" : kind === "fit" ? "view.zoomFit" : "view.zoom100";
  try {
    await fc.execute(cmd);
    const v = await fc.execute("view.get");
    if (v && Number.isFinite(v.zoom)) set({canvasZoom: v.zoom});
  } catch (err) { toast((err as Error).message, {tone: "danger"}); }
}

// A page hint is verified against its current subtree before use: other peers
// can move or delete layers while the chat is open.
const pageHints = new WeakMap<PageControl, Map<number, number>>();

function indexPage(node: Tree, page: number, pages: Map<number, number>) {
  pages.set(node.id, page);
  for (const child of node.children || []) indexPage(child, page, pages);
}

async function layersOnOnePage(fc: PageControl, ids: number[]) {
  // select.set resolves a single layer’s current page, including after a move.
  if (ids.length === 1) return ids;
  const hints = pageHints.get(fc);
  const hinted = hints?.get(ids[0]);
  if (hinted !== undefined && ids.every(id => hints?.get(id) === hinted)) {
    const page = await fc.request("node.get", {id: hinted, depth: 256, fields: []}).catch(() => null);
    const verified = new Map<number, number>();
    if (page) indexPage(page, hinted, verified);
    if (ids.every(id => verified.has(id))) return ids;
  }
  const doc = await fc.request("document.inspect", {allPages: true, depth: 256, fields: []});
  const pages = new Map<number, number>();
  for (const page of doc.pages) indexPage(page, page.id, pages);
  pageHints.set(fc, pages);
  const targets = new Set(ids.map(id => pages.get(id)));
  const target = targets.has(doc.currentPage) ? doc.currentPage : doc.pages.find(p => targets.has(p.id))?.id;
  if (target === undefined) throw new Error(t("Слой не найден"));
  return ids.filter(id => pages.get(id) === target);
}

export async function showLayers(ids: number[]) {
  try {
    const fc = canvasControl();
    const frame = document.querySelector<HTMLIFrameElement>("#projectCanvas");
    const peers = await fc?.execute("collab.peers");
    if (!fc || peers?.status !== "live" || peers.url !== frame?.dataset.invite) throw new Error(t("Холст не подключён"));
    await fc.execute("select.set", {ids: await layersOnOnePage(fc, ids)});
    await fc.execute("view.zoomSelection");
  } catch (err) { toast((err as Error).message, {tone: "danger"}); }
}
