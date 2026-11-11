# Drawing & Sketching Canvas

Category: Creative

Keywords: drawing, sketch, procreate, canvas, paint, illustration, digital, brush, layers, art, stylus

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Secondary (alternatives):
- Anti-Polish / Raw Aesthetic: `uipro-anti-polish-raw-aesthetic` — [specification](../uipro-anti-polish-raw-aesthetic/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

## Palette

Focus: Neutral canvas + full-spectrum color picker + tool panel dark

| Token | Color |
|---|---|
| background | #1C1917 |
| foreground | #FFFFFF |
| card | #262321 |
| card-foreground | #FFFFFF |
| muted | #231B28 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #7C3AED |
| primary-foreground | #FFFFFF |
| secondary | #8B5CF6 |
| secondary-foreground | #000000 |
| accent | #0891B2 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Canvas purple + tool teal on dark

## Layout

Landing page pattern: Interactive Product Demo + Storytelling
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: N/A - Canvas focused

## Reasoning

- Recommended pattern: Interactive Product Demo + Storytelling
- Color mood: Neutral canvas + full-spectrum color picker + tool panel dark
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle glow + Neon accents + High contrast
- Decision rules: {"if_light_mode_needed":["constraint:provide-theme-toggle"]}
- Anti-patterns: Excessive decoration + Pure white backgrounds
- Severity: HIGH

## Key considerations

Pressure sensitivity. Infinite canvas (pan/zoom). Layer management. Undo history. Export PNG/PSD/SVG.
