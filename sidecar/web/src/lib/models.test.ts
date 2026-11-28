import {describe, expect, it} from "vitest";
import {activeEffortOf, agentEffortOptions, cleanModelName, findModelGroup, groupModels, resolveModelForEffort} from "./models";
import type {Agent, Model} from "../api";

const AGY_MODELS: Model[] = [
  {id: "gemini-4-neon-high", name: "Gemini 4 Neon (High)"},
  {id: "gemini-4-neon-xhigh", name: "Gemini 4 Neon (XHigh)"},
  {id: "gemini-4-neon-medium", name: "Gemini 4 Neon (Medium)"},
  {id: "gemini-4-neon-low", name: "Gemini 4 Neon (Low)"},
  {id: "gemini-4-carbon-medium", name: "Gemini 4 Carbon (Medium)"},
  {id: "gemini-4-carbon-high", name: "Gemini 4 Carbon (High)"},
  {id: "gemini-4-carbon-low", name: "Gemini 4 Carbon (Low)"},
  {id: "gemini-pro-orchestrator-neon", name: "Orchestrator (Neon)"},
  {id: "gpt-oss-120b-medium", name: "GPT-OSS 120B (Medium)"},
];

describe("model effort grouping", () => {
  it("deduplicates effort-suffixed models and preserves non-effort suffixes", () => {
    const groups = groupModels(AGY_MODELS);
    expect(groups.map((g) => g.name)).toEqual([
      "Gemini 4 Neon",
      "Gemini 4 Carbon",
      "Orchestrator (Neon)",
      "GPT-OSS 120B",
    ]);
    expect(groups[0].variants.map((v) => v.effort)).toEqual(["low", "medium", "high", "xhigh"]);
    expect(groups[1].variants.map((v) => v.effort)).toEqual(["low", "medium", "high"]);
    expect(groups[2].variants).toEqual([]);
    expect(groups[3].variants.map((v) => v.effort)).toEqual(["medium"]);
  });

  it("resolves preferred effort or nearest fallback when switching models", () => {
    const neon = findModelGroup(AGY_MODELS, "gemini-4-neon-xhigh")!;
    const carbon = findModelGroup(AGY_MODELS, "gemini-4-carbon-medium")!;
    expect(resolveModelForEffort(neon, "low").id).toBe("gemini-4-neon-low");
    expect(resolveModelForEffort(neon, "max").id).toBe("gemini-4-neon-xhigh");
    expect(resolveModelForEffort(carbon, "xhigh").id).toBe("gemini-4-carbon-high");
    expect(resolveModelForEffort(carbon, "").id).toBe("gemini-4-carbon-high");
  });

  it("returns clean names and agent-specific effort options", () => {
    const agy: Agent = {id: "antigravity", name: "Antigravity", ok: true, models: AGY_MODELS};
    const codex: Agent = {id: "codex", name: "Codex", ok: true, models: [{id: "gpt-6.1-sol", name: "GPT-6.1 Sol"}]};
    expect(cleanModelName(agy, "gemini-4-neon-high")).toBe("Gemini 4 Neon");
    expect(cleanModelName(agy, "gemini-pro-orchestrator-neon")).toBe("Orchestrator (Neon)");
    expect(agentEffortOptions(agy, "gemini-4-neon-high")).toMatchObject({mode: "variant", levels: ["low", "medium", "high", "xhigh"]});
    expect(activeEffortOf(agy, "gemini-4-neon-xhigh", "")).toBe("xhigh");
    expect(agentEffortOptions(codex, "gpt-6.1-sol")).toMatchObject({mode: "flag", levels: ["", "low", "medium", "high", "xhigh"]});
    expect(activeEffortOf(codex, "gpt-6.1-sol", "high")).toBe("high");
  });
});
