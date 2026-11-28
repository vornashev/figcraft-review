import {describe, expect, it} from "vitest";
import type {Skill} from "../api";
import {computeWindow, matchesLibraryQuery, matchesSlashQuery} from "./skillSearch";

const sample: Skill[] = [
  {name: "graphite", title: "Graphite", summary: "тихий", description: "Cobalt: api, sdk", group: "style", mode: "manual", source: "builtin"},
  {name: "od-app", title: "Hiking Journal", summary: "Trail logs", group: "task", mode: "auto", source: "builtin", origin: "opendesign", category: "apps", style: "Organic"},
];

describe("skillSearch", () => {
  it("matches description only on 3+ chars in slash and always in library", () => {
    expect(matchesSlashQuery(sample[0], "sd", sample)).toBe(false);
    expect(matchesSlashQuery(sample[0], "sdk", sample)).toBe(true);
    expect(matchesLibraryQuery(sample[0], "sd", sample)).toBe(true);
    expect(matchesLibraryQuery(sample[1], "приложения", sample)).toBe(true);
    expect(matchesLibraryQuery(sample[1], "organic", sample)).toBe(true);
  });

  it("computes tight virtual windows for 2,500 variable-height rows", () => {
    const heights = Array.from({length: 2500}, (_, i) => (i % 50 === 0 ? 28 : 58));
    const top = computeWindow(heights, 0, 700, 300);
    expect(top.start).toBe(0);
    expect(top.end).toBeLessThan(30);
    expect(top.topPad).toBe(0);
    expect(top.bottomPad).toBeGreaterThan(100000);

    const mid = computeWindow(heights, 50000, 700, 300);
    expect(mid.start).toBeGreaterThan(800);
    expect(mid.end - mid.start).toBeLessThan(35);
    expect(mid.topPad + mid.bottomPad + heights.slice(mid.start, mid.end).reduce((a, b) => a + b, 0)).toBe(mid.totalHeight);

    const end = computeWindow(heights, mid.totalHeight, 700, 300);
    expect(end.end).toBe(2500);
    expect(end.bottomPad).toBe(0);
  });
});
