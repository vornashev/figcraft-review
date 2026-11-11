// The interface language, gettext-style like agent/i18n.py: the Russian text is the id, locales/en.ts its English.
// The chat server serves the page with <html lang> set to the language (?lang= overrides it); a change reloads the page.
import {EN, PLURALS_EN} from "./locales/en";

export type Lang = "ru" | "en";
export type Msg = keyof typeof EN;

const pick = (tag?: string | null): Lang => String(tag || "").toLowerCase().startsWith("ru") ? "ru" : "en";
export const lang: Lang = (() => {
  try { return pick(new URLSearchParams(location.search).get("lang") || document.documentElement.lang || "ru"); }
  catch { return "ru"; }  // no page (the unit tests): the texts as they are written
})();

/** `text` in the interface language, with `{name}` filled from `vars`. */
export function t(text: Msg, vars?: Record<string, unknown>): string {
  const s: string = lang === "en" ? EN[text] : text;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => k in vars ? String(vars[k]) : m) : s;
}

/** The word for `n` of `forms` (Russian one / few / many; English one / other, from PLURALS_EN). */
export function pluralWord(n: number, forms: [string, string, string], to: Lang = lang) {
  const en = to === "en" && PLURALS_EN[forms.join("|")];
  if (en) return n === 1 ? en[0] : en[1];
  const [one, few, many] = forms;
  return n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many;
}
