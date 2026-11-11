# Personal Finance Tracker

Category: Fintech/Crypto

Keywords: budget, expense, money, finance, spending, savings, tracker, personal, wallet

## Styles

Primary (combine them):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Conditional (see the decision rules):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Calm blue + success green + alert red + chart accents

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #101A34 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #1E40AF |
| primary-foreground | #FFFFFF |
| secondary | #3B82F6 |
| secondary-foreground | #000000 |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #FFFFFF |

Notes: Trust blue + profit green on dark

## Layout

Landing page pattern: Interactive Product Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: Financial Dashboard

## Reasoning

- Recommended pattern: Interactive Product Demo
- Color mood: Calm blue + success green + alert red + chart accents
- Typography mood: Modern + Clear hierarchy
- Key effects: Backdrop blur (10-20px) + Translucent overlays
- Decision rules: {"if_light_mode_needed":["constraint:provide-theme-toggle"],"if_low_performance":["style:flat-design"]}
- Anti-patterns: Pure white backgrounds
- Severity: HIGH

## Key considerations

Category pie/donut charts. Monthly trend lines. Budget progress bars. Transaction list with swipe actions. Receipt camera. Currency formatting. Recurring entries.
