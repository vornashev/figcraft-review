# Photo Editor & Filters

Category: Creative

Keywords: photo, edit, filter, vsco, snapseed, enhance, crop, retouch, adjust, luts, preset, adjust

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Secondary (alternatives):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Dark editor background + vibrant filter preview strip + tool icon accent

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #171939 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #7C3AED |
| primary-foreground | #FFFFFF |
| secondary | #6366F1 |
| secondary-foreground | #000000 |
| accent | #0891B2 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Editor violet + filter cyan on dark

## Layout

Landing page pattern: Feature-Rich Showcase + Interactive Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: N/A - Editor focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Interactive Demo
- Color mood: Dark editor background + vibrant filter preview strip + tool icon accent
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle glow + Neon accents + High contrast
- Decision rules: {"if_light_mode_needed":["constraint:provide-theme-toggle"]}
- Anti-patterns: Excessive decoration + Pure white backgrounds
- Severity: HIGH

## Key considerations

Non-destructive editing. Filter preview carousel. Histogram. RAW support. Batch export. Social share direct.
