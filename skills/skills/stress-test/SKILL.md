---
name: stress-test
description: Stress tests a selected FigCraft component or screen on a temporary row of frames beside the original under worst-case text lengths, numbers, quantities, missing fields and narrow widths, then reports what visibly breaks.
metadata:
  group: task
  mode: manual
  title: "Стресс-тест макета"
  summary: крайние случаи контента, чисел и ширин на холсте
---

# Stress test on the canvas

This skill takes one component or screen in FigCraft, duplicates it under the worst-case scenarios that can realistically reach it, and shows what visibly breaks.

It observes rather than redesigns: **never edit the original frame** and **do not fix anything unasked**. Designing normal product states belongs to `states`; a full design audit belongs to `review`.

## 1. Scope one target

One component or screen per run: the layer named in the message (`«name» (#id)`) or the current selection. If several unrelated frames are selected, list them and ask which one to stress test.

Inspect the original (`screenshot` + `get_node` with `outline: true`) and restate in one sentence what it shows and which parts come from dynamic data versus fixed labels.

## 2. Pick only matching stress axes

Stress only what can actually vary in production. Drop any axis whose cue does not match, and name the kept scenarios and dropped axes in one line before duplicating:

| Axis | Cue | Scenarios to render |
| --- | --- | --- |
| **Content length** | Dynamic titles, descriptions, user names, labels or translations | One short word; multi-sentence wrap (2–3× longer); one unbreakable token (e.g. `checkout_session_01J8QZ7K3M9X2P6V4N0R5T8W1Y` or a long URL); +35% translated copy |
| **Numbers & shape** | Prices, counters, dates, IDs, tabular columns | Large values (`12,840`, `999 999,99 ₽`), mixed scripts/diacritics, multi-digit badges |
| **Missing optional data** | Subtitles, avatars, tags, secondary metadata | Missing subtitle/description, no avatar/image, empty optional badges |
| **Quantity** | Lists, tables, tag groups, card grids | Zero items, one item, 3–5× items (overflow / crowding) |
| **Container width** | Always applies | Narrow container (`320px` or `390px` for mobile/cards, squeezed sidebar/column width); extra-wide container when desktop |

## 3. Build the stress row beside the original

- Place a temporary row (or wrapped grid) to the right of existing canvas content (`gap: 48px`), clearly named `<Original> · Stress: <Scenario>` with a short text label above each copy.
- Start from `edit.duplicate` of the original so every copy inherits the exact real tokens, fonts, layout rules, padding and components.
- Change **only** the scenario input (text content, item count, missing slot, or container width). Never tweak paddings, font sizes or styles in the harness — hiding a break invalidates the test.

## 4. Inspect and report only observed breaks

Run `lint_frame` on every stress frame and inspect `screenshot` (`maxSize ≤ 1000`) across the row. Report only what **visibly broke** or failed lint — never predicted issues or style preferences:

| Scenario | Frame | Observed break | Owner |
| --- | --- | --- | --- |
| Unbreakable 44-char ID | `#412` | Overflows card right edge; no wrap or truncation | `better-typography` |
| Missing avatar & subtitle | `#415` | Card collapses vertically; action button collides with badge | `better-layout` |
| Zero items | `#418` | Blank region with no empty-state message or action | `better-writing` |

- «Everything survived» is a valid, complete result — never pad the table with taste comments.
- If the designer asked to record findings as remarks, log each distinct root cause once on the **original** layer with `propose` (referencing the failing stress frame).
- Leave the stress-test frames on the canvas so the designer can inspect them directly, and note their frame IDs so they can be deleted in one step when asked.
- If the designer later asks to fix the breaks, fix the original (or its master component) following the owning `better-*` skill and re-check the failing scenarios.
