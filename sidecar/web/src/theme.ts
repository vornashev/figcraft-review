import {syncCanvasTheme} from "./canvas";

export type ThemeChoice = "system" | "dark" | "light";
export const SCHEME_KEY = "color-scheme";

export function readStoredTheme(): ThemeChoice {
  try {
    const v = localStorage.getItem(SCHEME_KEY);
    if (v === "dark" || v === "light") return v;
  } catch { /* storage blocked */ }
  return "system";
}

function reflectTheme(next: ThemeChoice) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) meta.content = next === "system" ? "light dark" : next;
  void root.offsetWidth;
  requestAnimationFrame(() => root.classList.remove("theme-switching"));
  void syncCanvasTheme();
}

export function applyThemeChoice(next: ThemeChoice) {
  try {
    if (next === "system") localStorage.removeItem(SCHEME_KEY);
    else localStorage.setItem(SCHEME_KEY, next);
  } catch { /* storage blocked */ }
  reflectTheme(next);
}

export function syncStoredTheme(event: StorageEvent) {
  if (event.key === SCHEME_KEY || event.key === null) reflectTheme(readStoredTheme());
}
