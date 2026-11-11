import {describe, expect, it} from "vitest";
import {pluralWord, t} from "./i18n";
import {EN, PLURALS_EN} from "./locales/en";

const sources = import.meta.glob(["./**/*.ts", "./**/*.tsx", "!./**/*.test.ts"], {query: "?raw", import: "default", eager: true}) as Record<string, string>;
const fields = (s: string) => [...new Set(s.match(/\{\w+\}/g) || [])].sort();

describe("the texts", () => {
  it("are Russian outside a page, with the values filled in", () => {
    expect(t("Новый чат — {0}", {0: "Ctrl+N"})).toBe("Новый чат — Ctrl+N");
  });
  it("have English with the same placeholders", () => {
    for (const [ru, en] of Object.entries(EN)) expect(fields(en), ru).toEqual(fields(ru));
  });
  it("have English plurals for every plural() of the page", () => {
    const used = Object.values(sources).flatMap((src) => [...src.matchAll(/plural\([^,]+, \["([^"]+)", "([^"]+)", "([^"]+)"\]\)/g)]
      .map((m) => `${m[1]}|${m[2]}|${m[3]}`));
    expect(used.length).toBeGreaterThan(10);
    for (const key of used) expect(PLURALS_EN[key], key).toBeTruthy();
    expect([1, 2, 5].map((n) => pluralWord(n, ["шаг", "шага", "шагов"], "en"))).toEqual(["step", "steps", "steps"]);
    expect([1, 2, 5].map((n) => pluralWord(n, ["шаг", "шага", "шагов"], "ru"))).toEqual(["шаг", "шага", "шагов"]);
  });
});
