# Water & Hydration Reminder

Category: Healthcare

Keywords: water, hydration, drink, reminder, daily, tracker, glasses, intake, health, cup, aqua

## Styles

Primary (combine them):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

## Palette

Focus: Refreshing blue + water wave animation + goal progress accent

| Token | Color |
|---|---|
| background | #F0F9FF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #EFF7FB |
| muted-foreground | #475569 |
| border | #E0F0F8 |
| primary | #0284C7 |
| primary-foreground | #000000 |
| secondary | #06B6D4 |
| secondary-foreground | #000000 |
| accent | #0891B2 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0284C7 |

Notes: Refreshing blue + water cyan

## Layout

Landing page pattern: Minimal & Direct + Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: N/A - Daily goal focused

## Reasoning

- Recommended pattern: Minimal & Direct + Demo
- Color mood: Refreshing blue + water wave animation + goal progress accent
- Typography mood: Playful + Rounded + Friendly
- Key effects: Multi-layer shadows + Spring bounce + Soft press 200ms
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Muted colors + Low energy
- Severity: HIGH

## Key considerations

Tap to log quickly. Animated fill visualization. Custom reminders. Goal by weight/weather. Streak system. Widget.
