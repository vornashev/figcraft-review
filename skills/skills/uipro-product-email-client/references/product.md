# Email Client

Category: Productivity

Keywords: email, mail, inbox, compose, thread, newsletter, filter, reply, gmail, spark, superhuman

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

## Palette

Focus: Clean white + brand primary + priority red + snooze amber

| Token | Color |
|---|---|
| background | #FFFFFF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F1F5FD |
| muted-foreground | #475569 |
| border | #E4ECFC |
| primary | #2563EB |
| primary-foreground | #FFFFFF |
| secondary | #3B82F6 |
| secondary-foreground | #000000 |
| accent | #DC2626 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Inbox blue + priority red

## Layout

Landing page pattern: Feature-Rich Showcase + Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: N/A - Inbox focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Demo
- Color mood: Clean white + brand primary + priority red + snooze amber
- Typography mood: Professional + Clean hierarchy
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration + Complex shadows + 3D effects
- Severity: HIGH

## Key considerations

Unified inbox. Swipe actions (archive/delete/snooze). Priority sorting. Smart reply. Unsubscribe tool.
