---
name: figcraft-landing
description: Design high-converting landing pages in FigCraft — strong above-the-fold hero, transformation-driven copy, varied section rhythm, light/dark contrast bands, Lucide icons, bespoke visuals, and hero-first visual verification.
metadata:
  group: base
  mode: auto
  category: websites
  title: Лендинги
  summary: конверсионный hero, ритм секций, светлые/тёмные полосы и проверка
---

# Designing High-Converting Landing Pages in FigCraft

**Priority:** Conversion clarity > Visual hierarchy > Narrative rhythm > Restraint.
Every section moves the visitor toward one primary action (sign up, buy, start free, request a demo). Cut anything that doesn't earn its space.

## Page Geometry & Grid

- **Desktop frame:** `1440px` wide, `layout: "vertical"`, `sizingV: "hug"` (grows naturally with sections), `clip: true`.
- **Content container:** cap and center content inside `1160–1200px` (`padding: [y, 120]` or centered inner container) so lines stay comfortable (`50–75` chars for body copy).
- **One alignment axis per section:** never mix centered headings with left-aligned body blocks in the same section. Never center-align more than 2–3 lines of body text.

## Copy & Conversion Rules

- **Hero = the entire pitch compressed:** header nav + headline + 1 concise lead sentence + primary CTA (+ optional secondary action) + hero visual must fit cleanly in the first `1440 × 820` above the fold.
- **Transformation over features:** lead with the outcome the visitor becomes (*"Finally feel in control"* > *"Ship faster"* > *"AI assistant"*). Keep headlines punchy (≤ 7–9 words).
- **Color for conversion:** keep the palette tight (neutrals + 1 strong accent). Reserve the primary accent color for CTA buttons and high-signal highlights — never dilute it across decorative blobs or every icon.
- **Real, believable copy:** concrete product value, realistic use-case labels, zero Lorem ipsum, zero generic purple-to-blue neon gradients unless requested.

## Section Rhythm & Visual Craft

- **Narrative arc:** *Hero (promise + visual)* → *Proof / Outcome showcase* → *How it works / Key capabilities* → *Deep-dive visual or Comparison / Pricing* → *Final CTA band* → *Clean structured Footer*.
- **Alternate density & tone:** never stack two identical card grids in a row. Alternate text-led and visual-led sections, and use **1–2 dark contrast bands** (for credibility, spotlight visual, or final CTA) against crisp light explanation sections.
- **Icons & bespoke visuals:** ALWAYS use native Lucide icons (`{type: "icon", icon: "arrow-right", size: 20, color: "$brand/accent"}`) — never raw Unicode symbols or emoji as icons. Use `{type: "vector", path: "M… Q…"}`, mini product UI previews, annotated diagrams, or `image.place` photos (always with contrast overlay/scrim under overlaid text).
- **Typography:** pair 2–3 deliberate roles from the system fonts listed in the first-turn catalog (e.g. expressive sans/serif display + clean body + monospace for tags/metrics). Body text ≥ `16px`; clear scale jumps (`56–72px` hero → `36–44px` section → `20–24px` subhead → `16–18px` body).

## Fast Iterative Workflow (hero first, never blind)

1. **Tokens in one call:** run one `apply_tokens` call (use `style: "<pinned-style>"` if a style/system is pinned, or define a cohesive palette + `textStyles`; numeric `letterSpacing` is in `px`, pass `"-2%"` / `"5%"` for percent).
2. **Nav + Hero first — build & look:** build the top-level page frame with Nav + Hero (plus optional `placeholder: true` section shells below) using `build({..., lint: true, screenshot: true})`. Inspect the hero screenshot immediately for above-the-fold framing, contrast, and typography before building the remaining sections.
3. **Remaining sections with inline checks:** build the remaining sections in 1–2 batches (`defs` + `{use, items}` for repeated cards/rows/pricing tiers) with `lint: true, screenshot: true`.
4. **Visual polish pass:** review the rendered page and tighten spacing, line wraps, button contrast, or alignment in a quick `batch` / `node.set` pass.
