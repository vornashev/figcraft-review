---
name: figcraft-slides
description: Design coherent, high-craft presentation decks in FigCraft — 16:9 slides, clear visual storytelling, custom diagrams, Lucide vector icons, strong typographic hierarchy, and iterative visual verification.
metadata:
  group: base
  mode: auto
  category: slides
  title: Презентации
  summary: слайды 16:9, диаграммы, ритм и визуальная проверка
---

# Designing Presentation Decks in FigCraft

**Priority:** Clarity > Readability > Hierarchy > Simplicity.
Slides are visual aids, not dense documents. One core idea per slide; short phrases over paragraphs; visuals carry meaning rather than decoration.

## Canvas & Grid

- **Slide size:** `16:9` — `1280×720` (default) or `1920×1080` when requested. Always set `clip: true` on each top-level slide frame.
- **Outer margin:** keep content ≥ `64px` from slide edges on `1280×720` (≥ `100px` on `1920×1080`).
- **Balanced canvas grid:** arrange slides in an even grid (e.g., 4×2 for 8 slides or 3×2 for 6 slides, `80px` gap). Avoid an orphan single slide alone on the bottom row when a balanced count fits naturally.
- **Deck continuity:** share one cohesive palette, header kicker (`TOPIC / SECTION`), subtle hairline footer rule, and monospace slide number (`01 / 08`) across every slide.

## Typography (`1280×720`; scale ×1.5 for `1920×1080`)

- **Cover title:** `72–108px` Bold, tight tracking (`-2%` to `-4%`, line-height `1.0–1.08`).
- **Slide title:** `42–54px` Bold, takeaway-driven (not a generic label), line-height `1.1–1.15`.
- **Subtitle / lead:** `20–24px` Regular/Medium, muted contrast.
- **Body / steps:** `18–22px`, line-height `1.25–1.35`. Never shrink body below `16px` to cram copy — cut words or split the slide.
- **Meta / footer / badges:** `12–15px` (ALL CAPS only for short kickers/labels with `4%–8%` tracking).
- **Font pairing:** check the installed fonts listed in the first-turn catalog and pair 2–3 purposeful roles (e.g. clean sans for titles/body + monospace like `IBM Plex Mono` / `JetBrains Mono` for shortcuts, step numbers, counters; serif or handwritten accent when it fits the topic). Never default every role to plain `Inter` when a stronger pairing is available.

## Visuals, Icons & Diagrams

- **Icons:** ALWAYS use native Lucide vector icons via `{type: "icon", icon: "mouse-pointer-2", size: 24, color: "$deck/accent"}`. **Never** use raw Unicode glyphs (`↖ ▭ → □ ★`) as fake icons.
- **Custom diagrams & expressive graphics:** use `{type: "vector", path: "M… Q…", stroke: "$deck/accent", strokeWeight: 2.5, strokeCap: "round", strokeJoin: "round"}`, `polygon` (`pointCount: 4` for diamonds), `arrow`, `dashes`, and subtle `rotation` (±1–3° for sticky notes or sketch cards) to build real diagrams, dot-grids, curved arrows, underlines, and visual callouts.
- **Restraint & pacing:** avoid putting every element into identical bordered boxes. Use negative space, hairline dividers, and asymmetric splits. Break monotony with **1–2 dark accent slides** (e.g. cover, collaboration, key statement, or practice slide) using the same accent color and footer structure.

## Layout Contracts (vary across consecutive slides)

- **Cover:** bold left title + underline/kicker + bespoke hero visual on the right (or centered high-impact statement).
- **3Pillars / Examples:** 3 equal columns, each with a mini visual/diagram on top + short title + 1–2 line caption.
- **IconRow / Tools:** 3–5 clean columns inside a unified strip or light tiles with Lucide icon badges, keycap/tag, and concise label.
- **Concept + Visual / Process:** 2-column split (numbered steps on one side, rich annotated diagram on the other — mirror left/right on later slides).
- **Compare2:** 2 balanced columns separated by a hairline rule with icon headers and clear contrast.
- **DarkBreak / KeyStatement:** dark background slide for a pivotal concept, collaboration scene, or quote.
- **Closing / Practice:** actionable 3-step exercise or crisp closing statement with concrete visual anchor.

## Fast Iterative Workflow (never build the whole deck blind)

1. **Tokens in one call:** run one `apply_tokens` call for the deck palette (2–3 core colors + neutrals + dark accent surface) and `textStyles`. Remember: numeric `letterSpacing` is in `px` (pass `"5%"` / `"-2%"` for percent).
2. **Anchor slide first — build & look:** build **Slide 01** first with `build({..., lint: true, screenshot: true})`. Inspect the screenshot right away to verify contrast, margins, typography, and graphic craft before scaling to the rest.
3. **Batch with inline checks:** build the remaining slides in batches of **2–3 slides** with `build({..., lint: true, screenshot: true})`, using `defs` + `{use, items}` for repeated chrome, steps, and rows.
4. **Visual polish pass:** after reviewing the screenshots, fix any cramped arrows, awkward line wraps, alignment drift, or weak visuals with a quick `batch` / `node.set` pass and re-check the touched slides.
