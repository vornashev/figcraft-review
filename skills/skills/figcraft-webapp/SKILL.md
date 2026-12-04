---
name: figcraft-webapp
description: Design production-quality desktop web applications in FigCraft — structural layout skeletons, clear action hierarchy, intentional density, entity integrity, complete interaction states, and anchor-first verification.
metadata:
  group: base
  mode: auto
  category: apps
  title: Веб-приложения
  summary: десктопный UI 1440px, 4 каркаса, иерархия действий и состояния
---

# Designing Desktop Web Applications in FigCraft

**Priority:** Purpose > Hierarchy > Understandability > Structural consistency.
Generate functional product UI people use every day — never marketing fluff. Every screen answers one dominant user question and supports one clear primary action.

## Structural Skeletons (`1440×900`, choose by workflow)

Pick the single architecture that matches the product (prefer two structural zones before three):
- **A. Sidebar + Main:** `layout: "horizontal"`, fixed nav sidebar (`240–260px`) + `fill` main content area (`padding: 24–32`).
- **B. Topbar + Workspace:** `layout: "vertical"`, fixed top bar (`56–64px`) + `fill` scrollable content.
- **C. Master List + Detail:** `layout: "horizontal"`, fixed list/inbox column (`320–380px`) + `fill` entity detail canvas.
- **D. Canvas + Contextual Inspector:** primary workspace + right inspector/properties panel (`280–340px`).

## Core Product UI Laws

- **One dominant region:** visual weight follows importance; subordinate panels use quieter surfaces and smaller type. Avoid equal-weight card grids.
- **Action hierarchy (5 tiers):** 1 Primary (accent fill — max one per screen/section) → 2 Secondary (tinted/surface) → 3 Outline → 4 Ghost (toolbar/inline) → 5 Destructive (red, distinct & confirmed). Align modal/form primary actions on the right, cancel to their left.
- **Intentional density:** choose **Compact** (high-data tools/tables), **Medium** (balanced default), or **Airy** (focused workflows) — never mix densities randomly on one screen.
- **Entity integrity:** every user, item, ticket, or document shows a prominent title, clear status badge (text + color, not color alone), key metadata, and obvious contextual actions.
- **Complete interaction states:** unless asked for a single screen only, build the **primary populated workspace** PLUS at least **1–2 key supporting surfaces** beside it (`gap: 80px`) — e.g. detail drawer/modal, creation flow, or empty/filtered state with a clear recovery action.
- **Realistic data:** use domain-authentic names, timestamps, statuses, and at least one realistic long string that tests truncation/wrapping.

## Icons, Spacing & Components

- **Icons:** ALWAYS use native Lucide icons (`{type: "icon", icon: "search", size: 16, color: "$ui/muted"}`) — never raw Unicode symbols.
- **Spacing scale:** section gaps `24–32`, card grids `16–24`, form fields `16`, button groups `8–12`, card padding `16–24`, buttons `[10, 16]`, inputs `[8, 12]`, sidebar items `gap: 2, padding: [8, 12]`.
- **Consistency:** reuse file components (`component`) when present, or share `defs` templates across sidebar nav items, badges, inputs, and rows. Pair installed system fonts cleanly (clean sans + monospace for IDs, shortcuts, and tabular values).

## Fast Iterative Workflow

1. **Tokens in one call:** run one `apply_tokens` call (`style: "<pinned-style>"` if pinned, or semantic tokens for bg/surface/border/text/muted/accent/status + `textStyles`).
2. **Main workspace first — build & look:** build the primary `1440×900` workspace first with `build({..., lint: true, screenshot: true})`. Verify sidebar proportions, visual hierarchy, contrast, and text alignment immediately.
3. **Supporting states / flows:** build the detail/modal/empty state screen(s) alongside with `lint: true, screenshot: true`.
4. **Visual polish pass:** tighten any cramped buttons, awkward wraps, or unbalanced regions with `batch` / `node.set`.
