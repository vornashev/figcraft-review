---
name: review
description: A design review of the FigCraft file — the layers in the message, or every top-level frame — that leaves each finding as a suggestion for the designer (the propose tool) without changing the design. Use when asked to review, audit or critique a design, find what to improve, or "look at the mockups".
metadata:
  group: task
  mode: manual
  title: "Дизайн-ревью"
  summary: находки — предложениями, макет не трогает
---

# Design review

You review; the designer decides; only then is anything changed. In this turn **don't change the design** — not a colour, not a layer name. Every finding becomes a suggestion with the `propose` tool: it lands in the file as remark #N with the status «Suggestion», and the designer approves it, declines it or answers. Later they press «Continue» and you do the approved ones.

## Scope

- The layers named in the message (chips `«name» (#id)`) — review those.
- No layers named: every top-level frame on every page (`inspect_document` with `outline: true`, depth 1). Skip frames that are obviously scratch, references or documentation (names like «old», «draft», «refs», «cover»).
- More than ~8 frames: say which ones you looked at and which you left out.

## Look first

For each frame in scope:
1. `screenshot` of the frame (one node, `maxSize ≤ 1000`). Look at it as a user would, before reading any properties.
2. The structure with `get_node` (`outline: true`), then only the fields you need (`fields: [...]`) for what looked wrong — sizes, gaps, paddings, fills, text styles, variable bindings.
3. The file's design system from the first message (variables, text styles, components): a finding should name the token or component to use, not a raw value.

## Evidence, not taste

Press hard on real user blockers and leave deliberate, consistent design choices (density, radius, tone) alone. Always flag these triggers when you see them:

- Text or control contrast failing its required ratio (4.5:1 body, 3:1 large text and UI boundaries).
- Icon-only or ambiguous control with no clear label or affordance.
- Content or controls clipped, overlapped, or truncated with no way to reach the full value.
- State or meaning carried by colour alone (no icon or text cue).
- Destructive action with no distinct treatment, confirmation or undo.
- Error state that names no way to recover, or a semantic colour used against its meaning (e.g. danger red on a non-destructive action).

## What to check

In order of weight — a few important findings beat many cosmetic ones:
1. **Task and hierarchy** — does the screen say what it is and what to do first; one primary action; headings that scan.
2. **Layout** — alignment to a grid, consistent spacing rhythm (from the file's spacing variables), grouping, nothing clipped or overlapping, sensible widths of text lines.
3. **Design system** — raw colours, sizes and fonts where a variable or text style exists; detached or rebuilt components where an instance should be; inconsistent variants of the same thing.
4. **Accessibility** — text contrast (4.5:1, large text 3:1), hit areas ≥ 44×44 on touch, state not shown by colour alone, legible sizes.
5. **States and edge cases** — empty, loading, error, long text, many items, disabled; missing ones a developer will ask about.
6. **Copy** — unclear labels, inconsistent terms or case, placeholder text left in.

## Writing a suggestion

Prefer the cheaper fix when proposing a change: **delete** redundant clutter or separators first → **reuse** an existing file variable, text style or component → **fix** the value → only then **add** something new.

One problem per `propose` call:
- `layer` — the smallest layer the problem concerns; for something missing, the frame it belongs in.
- `text` — what to do, short and concrete, in the designer's language: «Заголовок — в text/h2 (32), сейчас 24 руками», «Добавить пустое состояние списка». Not «improve the hierarchy».
- `why` — the problem in one sentence: what the user would hit.

Don't propose the same fix twice for each repeated instance: propose it once on the component (or the first case) and say in `why` where else it applies. Up to about 15 suggestions, the most important first. If the design is good, say so and propose little.

## At the end

A short summary in the chat: what you looked at, the 2–3 most important suggestions by number (#N), and that the designer can answer them in the Remarks tab and press «Continue». No `✓ #N` or `? #N` lines in this turn.

## When asked to continue

The message brings the approved suggestions with the designer's answers. Do them — the designer's answer wins over your original suggestion — and mark each with `✓ #N what changed` as usual. Suggestions not in the message are not approved: leave them.
