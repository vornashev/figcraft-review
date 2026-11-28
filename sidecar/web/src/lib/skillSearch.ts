// Precomputed lowercase search index and virtual-list window math for large skill catalogs (2,000+ skills).
import type {Skill} from "../api";
import {CATEGORIES, SOURCE, originName, originOf} from "./format";
import {resourceLabels} from "./designResources";

type IndexedSkill = {
  shortHay: string;
  fullHay: string;
  origin: string;
};

const indexCache = new WeakMap<Skill[], Map<Skill, IndexedSkill>>();

function buildEntry(s: Skill): IndexedSkill {
  const shortHay = `${s.name} ${s.title} ${s.summary} ${originName(s)} ${CATEGORIES[s.category || ""] || ""} ${s.style || ""} ${resourceLabels(s).join(" ")}`.toLowerCase();
  const fullHay = `${shortHay} ${SOURCE[s.source] || s.source} ${s.category || ""} ${s.description || ""}`.toLowerCase();
  return {shortHay, fullHay, origin: originOf(s)};
}

function indexFor(catalog: Skill[]): Map<Skill, IndexedSkill> {
  let map = indexCache.get(catalog);
  if (!map) {
    map = new Map();
    for (const s of catalog) map.set(s, buildEntry(s));
    indexCache.set(catalog, map);
  }
  return map;
}

export function indexedOrigin(s: Skill, catalog: Skill[]): string {
  return indexFor(catalog).get(s)?.origin ?? originOf(s);
}

export function matchesSlashQuery(s: Skill, q: string, catalog: Skill[]): boolean {
  if (!q) return true;
  const entry = indexFor(catalog).get(s) ?? buildEntry(s);
  return (q.length > 2 ? entry.fullHay : entry.shortHay).includes(q);
}

export function matchesLibraryQuery(s: Skill, q: string, catalog: Skill[]): boolean {
  if (!q) return true;
  const entry = indexFor(catalog).get(s) ?? buildEntry(s);
  return entry.fullHay.includes(q);
}

export type WindowSlice = {
  start: number;
  end: number;
  topPad: number;
  bottomPad: number;
  totalHeight: number;
  offsets: number[];
};

/** Compute the visible slice [start, end) for variable-height rows using prefix sums and binary search. */
export function computeWindow(
  heights: readonly number[],
  scrollTop: number,
  viewportHeight: number,
  overscanPx = 450,
): WindowSlice {
  const n = heights.length;
  const offsets = new Array<number>(n + 1);
  offsets[0] = 0;
  for (let i = 0; i < n; i++) offsets[i + 1] = offsets[i] + heights[i];
  const totalHeight = offsets[n];
  if (n === 0) return {start: 0, end: 0, topPad: 0, bottomPad: 0, totalHeight: 0, offsets};

  const viewH = Math.max(viewportHeight, 300);
  const minY = Math.max(0, scrollTop - overscanPx);
  const maxY = scrollTop + viewH + overscanPx;

  // Binary search first row whose bottom (offsets[i + 1]) > minY.
  let lo = 0, hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid + 1] <= minY) lo = mid + 1;
    else hi = mid;
  }
  const start = lo;

  // Binary search first row whose top (offsets[i]) >= maxY.
  lo = start;
  hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (offsets[mid] < maxY) lo = mid + 1;
    else hi = mid;
  }
  const end = Math.max(start + 1, Math.min(n, lo));

  return {
    start,
    end,
    topPad: offsets[start],
    bottomPad: Math.max(0, totalHeight - offsets[end]),
    totalHeight,
    offsets,
  };
}
