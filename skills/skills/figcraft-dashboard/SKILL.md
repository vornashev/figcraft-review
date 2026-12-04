---
name: figcraft-dashboard
description: Design scannable analytics dashboards in FigCraft — KPI hierarchy, native FigCraft charts (donut arcs, auto-layout bars, smooth vector sparklines), strict Table -> Row -> Cell layout, tabular figures, and secondary states.
metadata:
  group: base
  mode: auto
  category: dashboards
  title: Дашборды
  summary: KPI, нативные графики, таблицы Table→Row→Cell и состояния
---

# Designing Analytics Dashboards in FigCraft

**Priority:** Scannability > Data clarity > Honest hierarchy > Zero chart junk.
A dashboard answers *"what changed, why, and what needs action"* in 5 seconds. One dominant insight zone beats a wall of equal-sized boxes.

## Dashboard Layout (`1440×900`)

1. **Navigation & Control Header:** sidebar (`220–248px`) or clean topbar (`56–64px`) + page title + compact filter bar (date range selector, segment filter, search, 1 primary export/create action).
2. **KPI Summary Strip (3–4 metrics):** equal-width horizontal row (`gap: 16–20`). Each card shows a quiet label (`12–13px`), a large tabular figure (`28–36px`, `features: {"tnum": true}`), and a semantic delta pill (`+12.4%` with Lucide `trending-up` / `trending-down` icon + soft tint — never color alone). Optional mini sparkline.
3. **Primary Visualization Zone (2-column asymmetric split, e.g. 2/3 + 1/3):** one main trend/comparison chart paired with a complementary breakdown (donut/ranked list). Each chart carries one clear takeaway, restrained gridlines, and a clean legend.
4. **Actionable Data Table:** placed below the charts with clear column alignment, status pills, and row actions.

## Strict Table Hierarchy (CRITICAL)

Always build tables using nested frames — **never place text directly inside a Row without a Cell frame**, or columns will drift:
```
Table (col, sizingH: "fill", cornerRadius, stroke)
├─ Header Row (row, sizingH: "fill", height: 40, subtle surface bg)
│  ├─ Cell (frame/row, width: fixed or sizingH: "fill", sizingV: "fill", pad: [0, 12])
│  │  └─ Header label (12px muted SemiBold)
├─ Data Row (row, sizingH: "fill", height: 48, hairline bottom divider)
│  ├─ Cell (matching width!) → entity title / status pill / right-aligned tnum number / action icon
```
- Main name column: `sizingH: "fill"`; short columns (status, date, amount, actions): fixed widths matching the header cell.
- Left-align text, **right-align numbers with `features: {"tnum": true}`**, show 4–7 columns max, realistic domain records (zero Lorem or "Item 1").

## Native FigCraft Charts

- **Bar charts:** `row` of `col` auto-layout columns with proportional bar rectangles + aligned x-axis labels underneath (never manually place floating text over bars). Highlight the focal bar with accent color, keep others neutral/muted.
- **Donut / Ring charts:** stacked `ellipse` layers using `arcStart`, `arcSweep`, and `arcInner` (e.g. `0.68`) + center total KPI + crisp legend list with color dots and exact values beside it.
- **Trend / Area / Sparkline charts:** `{type: "vector", path: "M… C…", stroke: "$dash/accent", strokeWeight: 2.5, strokeCap: "round", strokeJoin: "round"}` over subtle horizontal gridlines, plus a highlighted active data point dot + tooltip callout.

## Icons, Color & States

- **Icons:** ALWAYS use native Lucide icons (`{type: "icon"}`) — never raw Unicode arrows or emoji.
- **Color discipline:** neutral surfaces (`90%`), 1 primary chart accent, semantic green/amber/red reserved strictly for status and deltas.
- **Secondary state:** alongside the main populated dashboard (`gap: 80px`), include a well-crafted **secondary view or state** when helpful (e.g. filtered empty state with *"Clear filters"* action, or row detail drawer).

## Fast Iterative Workflow

1. **Tokens in one call:** one `apply_tokens` call (`style: "<pinned-style>"` if pinned, or semantic bg/card/border/ink/muted/accent + semantic green/amber/red + `textStyles` pairing clean sans + monospace/tabular numerals).
2. **Primary dashboard first — build & look:** build the main `1440×900` dashboard with `build({..., lint: true, screenshot: true})`. Immediately verify KPI alignment, chart readability, and table column grids.
3. **Secondary state & polish:** build any secondary state/detail screen with `lint: true, screenshot: true`, then run a quick `batch` / `node.set` polish pass to fix any text wraps or spacing drift.
