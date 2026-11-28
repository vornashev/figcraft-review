// Deduplicate effort-suffixed model variants (e.g. "Gemini 4 Neon (High)" / "(XHigh)" / "(Medium)" / "(Low)")
// into clean base models, and resolve the matching model ID + effort level per agent.
import type {Agent, Effort, HiddenModels, Model} from "../api";

export const EFFORT_ORDER: Effort[] = ["low", "medium", "high", "xhigh", "max"];
const EFFORT_RE = /\s*\((low|medium|high|xhigh|max)\)\s*$/i;
const ID_EFFORT_RE = /-(low|medium|high|xhigh|max)$/i;

export type ModelVariant = {effort: Effort; model: Model};
export type ModelGroup = {
  key: string;
  name: string;
  description?: string;
  variants: ModelVariant[];
  defaultModel: Model;
  models: Model[];
};

export function parseModelEffort(m: Model): {baseKey: string; baseName: string; effort: Effort | null} {
  const nameMatch = m.name.match(EFFORT_RE);
  if (nameMatch) {
    const effort = nameMatch[1].toLowerCase() as Effort;
    const baseName = m.name.slice(0, nameMatch.index).trim();
    const idMatch = m.id.match(ID_EFFORT_RE);
    const baseKey = idMatch && idMatch[1].toLowerCase() === effort
      ? m.id.slice(0, idMatch.index)
      : baseName.toLowerCase();
    return {baseKey, baseName, effort};
  }
  return {baseKey: m.id, baseName: m.name, effort: null};
}

const PREF_ORDER: Effort[] = ["high", "medium", "xhigh", "low", "max"];

function pickDefault(variants: ModelVariant[], fallback: Model): Model {
  for (const e of PREF_ORDER) {
    const hit = variants.find((v) => v.effort === e);
    if (hit) return hit.model;
  }
  return variants[0]?.model || fallback;
}

export function groupModels(models: Model[]): ModelGroup[] {
  const order: string[] = [];
  const map = new Map<string, {name: string; description?: string; variants: ModelVariant[]; models: Model[]}>();
  for (const m of models) {
    const {baseKey, baseName, effort} = parseModelEffort(m);
    let entry = map.get(baseKey);
    if (!entry) {
      entry = {name: baseName, description: m.description, variants: [], models: []};
      map.set(baseKey, entry);
      order.push(baseKey);
    }
    entry.models.push(m);
    if (!entry.description && m.description) entry.description = m.description;
    if (effort && !entry.variants.some((v) => v.effort === effort)) {
      entry.variants.push({effort, model: m});
    }
  }
  return order.map((key) => {
    const entry = map.get(key)!;
    entry.variants.sort((a, b) => EFFORT_ORDER.indexOf(a.effort) - EFFORT_ORDER.indexOf(b.effort));
    return {
      key,
      name: entry.name,
      description: entry.description,
      variants: entry.variants,
      defaultModel: pickDefault(entry.variants, entry.models[0]),
      models: entry.models,
    };
  });
}

export function findModelGroup(models: Model[], modelId?: string): ModelGroup | undefined {
  const groups = groupModels(models);
  if (!modelId) return groups[0];
  return groups.find((g) => g.key === modelId || g.models.some((m) => m.id === modelId));
}

export function visibleModelGroups(agent: Agent, hidden?: HiddenModels): ModelGroup[] {
  const hiddenKeys = new Set(hidden?.[agent.id]);
  return groupModels(agent.models).filter((group) => !hiddenKeys.has(group.key));
}

export function matchesModel(group: ModelGroup, words: string[], agent = ""): boolean {
  if (!words.length) return true;
  const text = [agent, group.name, group.key, ...group.models.flatMap((model) => [model.name, model.id])].join(" ").toLowerCase();
  return words.every((word) => text.includes(word));
}

export function resolveModelForEffort(group: ModelGroup, preferred?: Effort | ""): Model {
  if (!group.variants.length) return group.defaultModel;
  if (preferred) {
    const exact = group.variants.find((v) => v.effort === preferred);
    if (exact) return exact.model;
    if (preferred === "max") {
      const xh = group.variants.find((v) => v.effort === "xhigh");
      if (xh) return xh.model;
      const hi = group.variants.find((v) => v.effort === "high");
      if (hi) return hi.model;
    }
    if (preferred === "xhigh") {
      const hi = group.variants.find((v) => v.effort === "high");
      if (hi) return hi.model;
    }
  }
  return group.defaultModel;
}

export function cleanModelName(agent: {models: Model[]} | undefined, modelId?: string): string | undefined {
  if (!modelId) return undefined;
  if (agent) {
    const g = findModelGroup(agent.models, modelId);
    if (g && (g.key === modelId || g.models.some((m) => m.id === modelId))) return g.name;
  }
  return modelId;
}

export function agentEffortOptions(agent: Agent | undefined, modelId?: string): {
  mode: "variant" | "flag";
  levels: (Effort | "")[];
  group?: ModelGroup;
} {
  if (!agent) return {mode: "flag", levels: []};
  const group = findModelGroup(agent.models, modelId);
  if (group && group.variants.length > 0) {
    return {mode: "variant", levels: group.variants.map((v) => v.effort), group};
  }
  if (agent.id === "codex") return {mode: "flag", levels: ["", "low", "medium", "high", "xhigh"], group};
  return {mode: "flag", levels: ["", "low", "medium", "high", "xhigh", "max"], group};
}

export function activeEffortOf(agent: Agent | undefined, modelId: string | undefined, settingsEffort?: Effort | ""): Effort | "" {
  const {mode, group} = agentEffortOptions(agent, modelId);
  if (mode === "variant" && group) {
    const v = group.variants.find((x) => x.model.id === modelId);
    if (v) return v.effort;
    return group.variants[0]?.effort || "";
  }
  return settingsEffort || "";
}
