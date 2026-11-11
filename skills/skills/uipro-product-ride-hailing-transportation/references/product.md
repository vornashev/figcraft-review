# Ride Hailing / Transportation

Category: Travel

Keywords: ride, taxi, uber, lyft, transport, carpool, driver, trip, fare

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

Secondary (alternatives):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Conditional (see the decision rules):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Brand primary + map neutral + status indicator colors

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #10182B |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #1E293B |
| primary-foreground | #FFFFFF |
| secondary | #334155 |
| secondary-foreground | #FFFFFF |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #FFFFFF |

Notes: Map dark + route blue

Primary is a surface tone here (1.22:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Conversion-Optimized + Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: Real-Time Monitoring + Map

## Reasoning

- Recommended pattern: Conversion-Optimized + Demo
- Color mood: Brand primary + map neutral + status indicator colors
- Typography mood: Professional + Clean hierarchy
- Key effects: Backdrop blur (10-20px) + Translucent overlays
- Decision rules: {"if_low_performance":["style:flat-design"],"if_conversion_focused":["constraint:add-urgency-colors"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

Map-centric full-screen UI. Pickup/dropoff pins + route polyline. Driver card (photo/rating/vehicle). Fare estimate. Trip timer. Safety SOS button. Payment sheet.
