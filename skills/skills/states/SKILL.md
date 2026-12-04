---
name: states
description: Maps and builds every product or interactive state of a selected FigCraft screen or component right beside the original on the canvas, using realistic data and the file's own tokens and components.
metadata:
  group: task
  mode: manual
  title: "Состояния экрана"
  summary: разложить все состояния рядом на холсте
---

# Screen and component states

This skill takes one screen or component in FigCraft and lays out every state it needs beside the original frame, using the file's own variables, text styles and components.

It is a canvas workbench, not a critique: **never edit the original frame**. Reviewing a design belongs to `review`, and testing extreme content or widths belongs to `stress-test`.

## 1. Scope one screen or component

Work on one frame or component per run: the layer named in the message (`«name» (#id)`) or the current selection. If the selection covers several unrelated screens, list them and ask which one to expand.

Inspect the original first: `screenshot` (`maxSize ≤ 1000`) and `get_node` (`outline: true`) so you understand its layout, tokens, components and data before duplicating anything.

## 2. Choose only reachable states

List only states this screen or component can actually hit — never invent states the product does not have:

| Kind | States to consider |
| --- | --- |
| **Data** | Loading (skeleton or progress), empty (with a real next step), error (with recovery), single item, dense / scrolled list, stale or syncing |
| **Access / Feature** | Read-only / missing permissions, locked or plan limit reached, trial or onboarding |
| **Interaction** *(for a component)* | Default, hover, focus (visible ring), pressed, selected, disabled, error / validation |

Before drawing, state the chosen states in one short list grouped by kind, and say in one line which kinds you dropped and why. Combine kinds only where the product genuinely branches on the pair (e.g. read-only empty), never as a Cartesian grid.

## 3. Build states beside the original

- Place the new frames in a tidy row (or one row per group) to the right of existing frames (`gap: 80px`), matching the original's exact width, chrome, header and padding.
- Start from `edit.duplicate` of the original when preserving surrounding chrome, or build with the file's variables, text styles, component instances and Lucide icons (`{type: "icon", ...}`). For a component's interactive states, offer or assemble a component set (`component.combineVariants`) when the original is a component.
- Name every frame clearly in the product's language: `<Original> · Loading`, `<Original> · Empty`, `<Original> · Error`, `<Original> · No access` (or Russian equivalents when the file is in Russian).
- Reuse the file's tokens and styles everywhere — never introduce new hex colours, fonts or radii just for a secondary state.

## 4. Use product-shaped content

Realistic copy reveals real layout problems; placeholders hide them:

- Write authentic names, timestamps, counts and recovery actions matching the product's voice (`better-writing`). Never write «Lorem ipsum», «Item 1», «Test user» or three identical rows.
- Every empty state explains what belongs here and gives a clear primary action (or explains why it is empty when read-only).
- Every error state states what happened and names a concrete way to recover (`Retry`, `Reconnect`, `Edit settings`), never relying on colour alone (`better-accessibility`).
- Loading states mirror the real structure's geometry so layout does not jump when content arrives.

## 5. Verify every state

Run `lint_frame` on every created frame and inspect a `screenshot` of the key states (or the whole row) to confirm:
- No clipping, zero-size layers, overlapping text or raw unstyled values.
- Identical chrome, alignment and visual rhythm across all states.
- Contrast, focus visibility and status cues hold up in error, disabled and locked states.

## At the end

Give a short table of created frames (`State · Frame #id · Notes`), note any dropped kinds, and confirm the original frame was left untouched.
