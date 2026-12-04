// The page's state in one place: components read it with useApp(), actions change it with set().
import {useMemo, useSyncExternalStore} from "react";
import {flushSync} from "react-dom";
import {projectBase} from "./api";
import type {Layer, Chat, Comment, Effort, Remark, ServerState, Seg, Skill, SkillDetail} from "./api";
import {cleanModelName} from "./lib/models";
import {parseSkillPrefs, PREFS_KEY, type SkillPrefs} from "./lib/skillPrefs";
import {parseSkillSources, SOURCES_KEY, type SkillSources} from "./lib/skillSources";

export type MenuKind = "chats" | "plus" | "models" | "effort" | "access" | "pinned" | "slash" | "mention" | "variants";
export type WorkspaceMode = "side" | "dock";
export type PanelSide = "left" | "right";
export const PANEL_MIN_W = 320;
export const PANEL_MAX_W = 560;
export const PANEL_DEFAULT_W = 380;
export type SkillList = Skill[] & {more?: Record<string, number>};
export type Slash = {mode: "message" | "pin"; q: string; i: number; category?: string; resourceKind?: string; sources?: SkillSources; touched?: boolean; open: Set<string>; items: SkillList};
export type MentionItem = {c: Seg; desc: string; status?: string; mauve?: boolean};
export type Mention = {q: string; i: number; items: MentionItem[]; indexing?: boolean};
export type Library = {screen: "catalog" | "card" | "help" | "add"; q: string; group: string; sources?: SkillSources; category?: string; resourceKind?: string; collection?: string; name?: string;
  detail: SkillDetail | null; error?: string | null};
export type State = {
  S: ServerState;
  canvasOpen: boolean;
  canvasLayers: Layer[];
  canvasPage?: number;
  canvasDirty: boolean;
  canvasSaving: boolean;
  canvasSaveFailed: boolean;
  canvasConnected: boolean;
  canvasZoom: number | null;
  canvasTabBarH: number;
  canvasTool: string;
  canvasDevMode: boolean;
  workspaceMode: WorkspaceMode;
  panelSide: PanelSide;
  panelWidth: number;
  dockPeek: boolean;
  canvasInspector: boolean;
  chat: Chat | null;
  view: "chat" | "remarks";
  settingsOpen: boolean;
  library: Library | null;
  R: {list: Remark[]; comments: Comment[]; error: string | null; active: number; filter: string; showClosed?: boolean; reopen?: number};
  start: {pick: number; off: boolean};
  draftSkills: string[] | null;  // a chat not created yet: its pinned skills (null: the file's defaults)
  draftAuto: boolean;
  menu: MenuKind | null;
  slash: Slash | null;
  slashCategory: string;
  slashSources: SkillSources;
  slashView: "list" | "grid" | "preview";
  skillPrefs: SkillPrefs;
  mention: Mention | null;
  queued: Record<string, Seg[][]>;  // chat id → messages typed while its agent works, sent one by one when it stops
  uploads: number;
  failed: {file: File; error: string}[];  // uploads that broke; Повторить sends the file again
  gallery: {pics: Seg[]; index: number} | null;
  draft: number;  // bumps on every change of the editor's content
  dragging: number;  // files over the input: how many
  foldOpen: Set<string>;  // answers whose earlier calls and messages are unfolded
  statsOpen: boolean;
  gone: string[];  // chats deleted a moment ago: hidden while «Вернуть» can still bring them back
  escArmed: boolean;  // one Esc while the agent works: the second stops it
  times: number;  // ×N: variants the next message asks for (1: a single answer)
  draftMode: boolean;  // fast first-mockup mode: one anchor screen in 20–40s, then polish
  parallelMode: boolean;  // 2..6 attached screen chips run in parallel lanes (one lane per screen)
  lastEffort: "quick" | Effort;  // effort tint of the last sent prompt, carried onto the busy spinner ring
  modelPickSource: "pick" | "external";  // an in-menu pick folds the row into the pill; outside changes roll the name
  target: {run: string; n: number; title: string; agent?: string; model?: string} | null;  // the next message goes into this lane
};

let statsOpen = false;
try { statsOpen = localStorage.getItem("statsOpen") === "1"; } catch { /* no storage */ }
let skillPrefs = parseSkillPrefs(null);
try { skillPrefs = parseSkillPrefs(localStorage.getItem(PREFS_KEY)); } catch { /* no storage */ }
let slashView: State["slashView"] = "list";
let slashSources: SkillSources = null;
try { slashSources = parseSkillSources(localStorage.getItem(SOURCES_KEY), localStorage.getItem("figcraft.skillOrigin")); } catch { /* no storage */ }
try {
  const saved = localStorage.getItem("figcraft.skillView");
  if (saved === "grid" || saved === "preview") slashView = saved;
} catch { /* no storage */ }
let workspaceMode: WorkspaceMode = "side";
let panelSide: PanelSide = "left";
let panelWidth = PANEL_DEFAULT_W;
let canvasInspector = false;
try {
  const m = localStorage.getItem("figcraft.workspaceMode");
  if (m === "side" || m === "dock") workspaceMode = m;
  const side = localStorage.getItem("figcraft.panelSide");
  if (side === "left" || side === "right") panelSide = side;
  const w = Number(localStorage.getItem("figcraft.panelWidth"));
  if (Number.isFinite(w) && w >= PANEL_MIN_W && w <= PANEL_MAX_W) panelWidth = Math.round(w);
  canvasInspector = localStorage.getItem("figcraft.canvasInspector") === "1";
} catch { /* no storage */ }

let state: State = {
  canvasOpen: !!projectBase || (typeof location !== "undefined" && new URLSearchParams(location.search).has("canvas")), canvasLayers: [],
  canvasDirty: false, canvasSaving: false, canvasSaveFailed: false, canvasConnected: false, canvasZoom: null, canvasTabBarH: 40, canvasTool: "move", canvasDevMode: false,
  workspaceMode, panelSide, panelWidth, dockPeek: false, canvasInspector,
  S: {doc: {}, selection: [], agents: [], chats: [], settings: {mode: "figcraft"}, running: [], modes: []},
  chat: null, view: "chat", settingsOpen: false, library: null,
  R: {list: [], comments: [], error: null, active: 0, filter: "all"},
  start: {pick: 0, off: false}, draftSkills: null, draftAuto: true,
  menu: null, slash: null, slashCategory: "all", slashSources, slashView, skillPrefs, mention: null, queued: {}, uploads: 0, failed: [], gallery: null,
  draft: 0, dragging: 0, foldOpen: new Set(), statsOpen, gone: [], escArmed: false, times: 1, draftMode: false, parallelMode: false,
  lastEffort: "quick", modelPickSource: "external", target: null,
};
const listeners = new Set<() => void>();

export const get = () => state;
export function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  const update = typeof patch === "function" ? patch(state) : patch;
  if (projectBase && update.chat && state.chat?.id !== update.chat.id) {
    try { localStorage.setItem(projectBase + "/chat", update.chat.id); } catch { /* Private browsing. */ }
  }
  try {
    if (update.workspaceMode && update.workspaceMode !== state.workspaceMode) localStorage.setItem("figcraft.workspaceMode", update.workspaceMode);
    if (update.panelSide && update.panelSide !== state.panelSide) localStorage.setItem("figcraft.panelSide", update.panelSide);
    if (update.panelWidth != null && update.panelWidth !== state.panelWidth) localStorage.setItem("figcraft.panelWidth", String(Math.round(update.panelWidth)));
    if (update.canvasInspector != null && update.canvasInspector !== state.canvasInspector) localStorage.setItem("figcraft.canvasInspector", update.canvasInspector ? "1" : "0");
  } catch { /* Private browsing. */ }
  if (!(Object.keys(update) as (keyof State)[]).some(key => !Object.is(state[key], update[key]))) return;
  state = {...state, ...update};
  listeners.forEach(l => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
// Use only when the caller immediately focuses or measures an element this patch reveals.
export const setSync = (patch: Partial<State>) => flushSync(() => set(patch));

/** Keep the previous snapshot while the values used by this view are unchanged. */
export function useApp(watch: (s: State) => readonly unknown[]): State {
  const snapshot = useMemo(() => {
    let previous: State;
    let values: readonly unknown[] | undefined;
    return () => {
      if (previous === state) return previous;
      const next = watch(state);
      if (!values || values.length !== next.length || !values.every((v, i) => Object.is(v, next[i]))) {
        values = next;
        previous = state;
      }
      return previous;
    };
  }, [watch]);
  return useSyncExternalStore(subscribe, snapshot);
}

// derived
export const selectedLayers = (s = state) => s.canvasOpen ? s.canvasLayers : s.S.selection || [];
export const running = (s = state) => !!s.chat && s.S.running.some((r) => r.chat === s.chat!.id);
export const waiting = (s = state) => s.R.list.filter((r) => r.status === "question" || r.status === "review" || r.status === "proposal");
export const answered = (s = state) => s.R.comments.filter((c) => c.answered);  // comments the agent replied to
export const agentOf = (id?: string, s = state) => s.S.agents.find((a) => a.id === id);
export const modelName = (a: {models: {id: string; name: string}[]} | undefined, m?: string) => cleanModelName(a, m);
const skillByNameCache = new WeakMap<Skill[], Map<string, Skill>>();
export function skillOf(n: string, s = state) {
  const list = s.S.skills;
  if (!list?.length) return undefined;
  let map = skillByNameCache.get(list);
  if (!map) {
    map = new Map();
    for (const k of list) map.set(k.name, k);
    skillByNameCache.set(list, map);
  }
  return map.get(n);
}
export const pinned = (s = state) => s.chat ? (s.chat.skills || []) : (s.draftSkills ?? s.S.skillDefaults ?? []);
export const autoOn = (s = state) => s.chat ? s.chat.autoSkills !== false : s.draftAuto;
export const remarksView = (s = state) => s.view === "remarks" && !s.settingsOpen && !s.library;
