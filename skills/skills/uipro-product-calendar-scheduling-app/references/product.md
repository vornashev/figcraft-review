# Calendar & Scheduling App

Category: Productivity

Keywords: calendar, scheduling, planner, agenda, events, reminder, appointment, organize, date, sync

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

## Palette

Focus: Clean blue + event category accent colors + success green

| Token | Color |
|---|---|
| background | #F8FAFC |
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
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Calendar blue + event green

## Layout

Landing page pattern: Feature-Rich Showcase + Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: N/A - Calendar focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Demo
- Color mood: Clean blue + event category accent colors + success green
- Typography mood: Bold + Clean + Sans-serif
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Complex shadows + 3D effects
- Severity: HIGH

## Key considerations

Event color coding. Week/month/day views. Recurring events. Conflict detection. Multi-calendar sync.
