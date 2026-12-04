---
name: figcraft-mobile
description: Design cohesive mobile app flows in FigCraft — 390px vertical hug screens, OS status bar, floating capsule or native tab bar, touch ergonomics, realistic primary/empty/supporting states, and anchor-first verification.
metadata:
  group: base
  mode: auto
  category: apps
  title: Мобильные приложения
  summary: экраны 390px, status/tab bar, flow и состояния под одну руку
---

# Designing Mobile App Flows in FigCraft

**Priority:** Clarity > Hierarchy > One-handed touch ergonomics > System consistency.
Design cohesive, scannable phone flows with real content and supporting states — not disconnected decorative mockups.

## Screen Anatomy & Flow

- **Frame sizing:** `390px` wide (or target device width), `layout: "vertical"`, `sizingV: "hug"` (min height `844px`, expanding downward to fit full scrollable content — never clip content at 844px), `clip: true`.
- **Cohesive flow:** place screens in a horizontal row (`gap: 72–80px`). Unless asked for a single screen, create **3–4 connected screens**: primary home/feed screen + key detail or action flow + realistic empty or supporting state (e.g. sheet, filter, or confirmation).
- **Exact vertical order:**
  1. **Status Bar (`54–62px` tall):** time (`9:41`) on the left, signal/wifi/battery Lucide icons on the right, vertically centered. Never place app UI behind it.
  2. **Content Wrapper:** ONE vertical container owning consistent left/right padding (`16–20px`) and vertical rhythm (`gap: 20–28px` between major sections, `10–14px` within related items). Do NOT repeat horizontal padding on child sections and never use empty spacer layers.
  3. **Tab Bar (when app has 3–5 top-level destinations):** place as the **last child of the screen's vertical stack** (never `absolute` so it never overlaps scrolled content), with `12–16px` bottom/side breathing room.

## Tab Bar & Navigation

- **Modern floating capsule bar (default for iOS/modern apps):** inset `16px` from sides and `12px` above bottom, `56–60px` tall, full capsule radius (`cornerRadius: 28–30`), `6px` inner padding, subtle elevated surface fill + soft shadow.
- **Tab items:** Lucide icon (`{type: "icon", size: 22}`) stacked above a `10–11px` sentence-case label, centered. Active tab uses accent color + soft capsule highlight pill (distinguishable by shape/weight, not color alone); inactive tabs use muted neutral.
- **Uniform titles:** keep the same screen title text style across every screen. Use bottom sheets (not side panels) for secondary controls, and cards/lists (never wide multi-column tables) for structured data.

## Touch Ergonomics & Visual Craft

- **One primary intent per screen:** the top 1–2 elements immediately answer *"where am I"* and *"what can I do here"*.
- **Thumb zone:** keep primary CTAs and frequent controls reachable in the lower half; every interactive target ≥ `44×44` (`44pt` iOS / `48dp` Android), even if its visible glyph is smaller.
- **Icons & typography:** ALWAYS use native Lucide icons (`{type: "icon"}`) — never raw Unicode symbols. Pair installed system fonts cleanly (e.g. `Golos Text` / `Inter` + `IBM Plex Mono` for prices, counters, timers). Body `≥ 15px`, secondary metadata `12–13px`, contrast `≥ 4.5:1`.

## Fast Iterative Workflow

1. **Tokens in one call:** run one `apply_tokens` call (use `style: "<pinned-style>"` if a style/design system is pinned, otherwise create a crisp semantic palette + `textStyles`).
2. **Anchor screen first — build & look:** build **Screen 01** (status bar + content + tab bar) first with `build({..., lint: true, screenshot: true})`. Inspect spacing, legibility, and chrome before replicating across the flow.
3. **Flow & states:** build the remaining 2–3 screens (reusing `defs` templates for status bar, tab bar, list rows, and cards) with `lint: true, screenshot: true`.
4. **Visual polish pass:** fix any clipping, tight touch targets, or misaligned icons in a quick `batch` pass.
