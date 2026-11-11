# Bookmark & Read-Later

Category: Productivity

Keywords: bookmark, read-later, save, article, pocket, link, reading, archive, collection, raindrop

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Editorial Grid / Magazine: `uipro-editorial-grid-magazine` — [specification](../uipro-editorial-grid-magazine/references/style.md)
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)

## Palette

Focus: Paper warm white + ink neutral + minimal accent + tag colors

| Token | Color |
|---|---|
| background | #FFFBEB |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FCF6F0 |
| muted-foreground | #475569 |
| border | #FAEEE1 |
| primary | #D97706 |
| primary-foreground | #000000 |
| secondary | #F59E0B |
| secondary-foreground | #0F172A |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #D97706 |

Notes: Warm amber + link blue

## Layout

Landing page pattern: Minimal & Direct + Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: N/A - List focused

## Reasoning

- Recommended pattern: Minimal & Direct + Demo
- Color mood: Paper warm white + ink neutral + minimal accent + tag colors
- Typography mood: Professional + Clean hierarchy
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration + Complex shadows + 3D effects
- Severity: HIGH

## Key considerations

Fast save via share sheet. Article distraction-free view. Tags and collections. Offline sync. Reading progress.
