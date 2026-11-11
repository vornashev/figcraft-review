# Expense Splitter / Bill Split

Category: Fintech/Crypto

Keywords: split, expense, bill, aa, share, friends, group, settle, debt, payment, owe

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

## Palette

Focus: Success green + alert red + neutral grey + avatar accent colors

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F0F8F6 |
| muted-foreground | #475569 |
| border | #E1F2ED |
| primary | #059669 |
| primary-foreground | #000000 |
| secondary | #10B981 |
| secondary-foreground | #000000 |
| accent | #DC2626 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #059669 |

Notes: Balance green + owe red

## Layout

Landing page pattern: Minimal & Direct + Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: N/A - Balance focused

## Reasoning

- Recommended pattern: Minimal & Direct + Demo
- Color mood: Success green + alert red + neutral grey + avatar accent colors
- Typography mood: Bold + Clean + Sans-serif
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Complex shadows + 3D effects + Muted colors + Low energy
- Severity: HIGH

## Key considerations

Group expense tracking. Debt simplification algorithm. Payment reminders. Multi-currency. Receipt photo import.
