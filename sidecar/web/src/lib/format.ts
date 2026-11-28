// Words, numbers and chips: pure helpers with no page state.
import {pluralWord, t} from "../i18n";
import type {Comment, Layer, Part, Remark, Seg, Skill, Step} from "../api";

export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]!);
export const short = (s: unknown, n: number) => { const t = String(s || "").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
export const plural = (n: number, forms: [string, string, string]) => `${n} ${pluralWord(n, forms)}`;  // forms in Russian

export const ICON: Record<string, string> = {FRAME: "#", TEXT: "T", INSTANCE: "◇", COMPONENT: "❖", COMPONENT_SET: "❖", GROUP: "▢", SECTION: "§",
  VECTOR: "✎", RECTANGLE: "▭", ELLIPSE: "○", LINE: "╱", IMAGE: "▨"};
export const layerChip = (n: Layer): Seg => ({kind: "layer", id: n.id, label: n.name, icon: ICON[n.type || ""] || "•",
  title: `${String(n.type || "").toLowerCase()} · ${n.size || n.path || ""} · #${n.id}`});
export const remarkChip = (r: Pick<Remark, "num" | "text">): Seg => ({kind: "remark", num: r.num, label: `#${r.num} ${short(r.text, 28)}`, icon: "alert", title: r.text});
export const commentChip = (c: Pick<Comment, "id" | "text">): Seg => ({kind: "comment", id: c.id, label: short(c.text, 30), icon: "comment", title: c.text});
export const REMARKS: Seg = {kind: "remarks", label: t("Замечания"), icon: "alert", title: t("Открытые замечания из review.py")};

export const GROUPS: Record<string, [string, string, string?]> = {base: [t("Основа"), "book", t("всегда в каждом ходе")], style: [t("Стиль"), "palette"],
  system: [t("Дизайн-система"), "shape", t("одна на чат")], library: [t("Библиотека компонентов"), "puzzle", t("экран из её компонентов")], platform: [t("Платформа"), "phone"],
  quality: [t("Качество"), "done"], task: [t("Задачи"), "fix"], other: [t("Другие"), "puzzle"]};
export const group = (g?: string) => GROUPS[g || ""] || GROUPS.other;
export const EXCLUSIVE = new Set(["system"]);
export const SOURCE: Record<string, string> = {builtin: t("встроенный"), project: t("проект"), mine: t("мой"), "pen.dev": "pen.dev"};
export const ORIGINS: Record<string, string> = {opendesign: "OpenDesign", hallmark: "Hallmark", typeui: "TypeUI", tweakcn: "tweakcn", uipro: "UI UX Pro Max", uxui: "UX-UI Agent Skills", "design-resources": t("Дизайн-ресурсы"), builtin: t("Встроенные"), project: t("Проект"), mine: t("Мои"), "pen.dev": "pen.dev"};
export const CATEGORIES: Record<string, string> = {websites: t("Сайты"), apps: t("Приложения"), dashboards: t("Дашборды"), slides: t("Презентации"), graphics: t("Графика"), "design-systems": t("Дизайн-системы"), themes: t("Темы"), brands: t("Бренды")};
export const originOf = (k: Pick<Skill, "origin" | "source">) => k.origin || k.source;
export const originName = (k: Pick<Skill, "origin" | "source">) => ORIGINS[originOf(k)] || originOf(k);
export const SKILL_MODES: Record<string, string> = {always: t("Всегда"), manual: t("Вручную"), auto: t("Сам")};
export const skillChip = (s: Skill): Seg => ({kind: "skill", name: s.name, group: s.group, label: s.title, icon: group(s.group)[1],
  title: `${group(s.group)[0]} · ${s.summary}`});

export const familyOf = (id?: string) => String(id || "").split(":")[0];  // claude:claude-2 is another Claude Code login
export const markGlyph = (id?: string) => ({claude: "claude", codex: "X", pi: "π", antigravity: "antigravity"} as Record<string, string>)[familyOf(id)] || "?";

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export const tokens = (n: number) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(n);
export const duration = (s: number) => s >= 60 ? t("{0} мин {1} с", {0: Math.floor(s / 60), 1: s % 60}) : t("{s} с", {s});
export const bytes = (n?: number) => n == null ? "" : n < 1024 ? t("{n} Б", {n}) : n < 1 << 20 ? t("{0} КБ", {0: Math.round(n / 1024)}) : t("{0} МБ", {0: (n / (1 << 20)).toFixed(1)});
export const sizeLabel = (n: number) => n < 1024 ? t("{n} Б", {n}) : t("{0} КБ", {0: Math.ceil(n / 1024)});
export const fileMeta = (s: Seg) => [String(s.label || "").split(".").pop()!.toUpperCase(), bytes(s.size)].filter(Boolean).join(" · ");
export function ago(at: number, now = Date.now() / 1000) {
  const s = now - at;
  return s < 60 ? t("сейчас") : s < 3600 ? t("{0} мин", {0: Math.round(s / 60)}) : s < 86400 ? t("{0} ч", {0: Math.round(s / 3600)}) : t("{0} дн", {0: Math.round(s / 86400)});
}
export function shortPath(p?: string) {
  const s = String(p || "").replace(/^\/home\/[^/]+/, "~").split("/");
  return s.length > 5 ? [...s.slice(0, 4), "…", s[s.length - 1]].join("/") : s.join("/");
}
import {projectBase} from "../api";
export const imageUrl = (p: string) => projectBase + (p.startsWith("/api/skill-image?") || p.startsWith("/api/shot?") ? p : "/api/image?path=" + encodeURIComponent(p));
export const modelDescription = (m: {id: string; description?: string}) => m.description
  || ({fable: t("Самая сильная, отвечает дольше"), opus: t("Для экранов и дизайн-системы"), sonnet: t("Быстрее, для правок по замечаниям"), haiku: t("Тексты и мелкие правки")} as Record<string, string>)[m.id.split("-")[1]] || "";

// enough Markdown for agent answers: paragraphs, lists, `code`, **bold**; the text is escaped first
const inline = (s: string) => s.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
const MD_CACHE = new Map<string, string>();
const MD_CACHE_MAX = 400;
export function md(s: string) {
  const hit = MD_CACHE.get(s);
  if (hit !== undefined) {
    MD_CACHE.delete(s);
    MD_CACHE.set(s, hit);
    return hit;
  }
  const out: string[] = [];
  let list: string[] | null = null;
  for (const line of esc(s).split("\n")) {
    const m = line.match(/^\s*[-*] (.*)/);
    if (m) { (list ||= []).push(`<li>${inline(m[1])}</li>`); continue; }
    if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; }
    if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  if (list) out.push(`<ul>${list.join("")}</ul>`);
  const html = out.join("");
  MD_CACHE.set(s, html);
  if (MD_CACHE.size > MD_CACHE_MAX) MD_CACHE.delete(MD_CACHE.keys().next().value!);
  return html;
}

// texts as they are, runs of steps in one card each
export type Block = {kind: "steps"; list: Step[]} | Exclude<Part, Step>;
export function groupSteps(parts: Part[]): Block[] {
  const out: Block[] = [];
  for (const p of parts) {
    if (p.kind === "step") {
      const last = out.at(-1);
      if (last?.kind === "steps") last.list.push(p); else out.push({kind: "steps", list: [p]});
    } else out.push(p);
  }
  return out;
}

// what came before the last message folds into one line; while the agent works its latest steps stay open
export function splitAnswer(parts: Part[], running?: boolean) {
  const lastText = parts.findLastIndex((p) => p.kind === "text");
  const cut = Math.max(lastText >= 0 ? lastText : running ? parts.findIndex((p) => p.kind === "step") : parts.length, 0);
  const head = parts.slice(0, cut), tail = parts.slice(cut);
  return {head, tail, calls: head.filter((p) => p.kind === "step").length, says: head.filter((p) => p.kind === "text").length};
}

// a layer's type in the answer's «Изменено на холсте», as the designer says it
const TYPES: Record<string, string> = {component: t("компонент"), component_set: t("набор вариантов"), instance: t("экземпляр"), frame: t("фрейм"),
  group: t("группа"), text: t("текст"), rectangle: t("прямоугольник"), ellipse: t("эллипс"), vector: t("вектор"), section: t("секция"), line: t("линия")};
export const layerType = (t?: string) => t ? TYPES[t.toLowerCase()] || t.toLowerCase() : "";
