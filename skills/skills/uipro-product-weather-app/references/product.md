# Weather App

Category: Productivity

Keywords: weather, forecast, temperature, climate, rain, sun, location, humidity

## Styles

Primary (combine them):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

Secondary (alternatives):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Conditional (see the decision rules):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Atmospheric gradients (sky blue → sunset → storm grey) + temp scale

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
| secondary | #0EA5E9 |
| secondary-foreground | #000000 |
| accent | #F59E0B |
| accent-foreground | #0F172A |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0284C7 |

Notes: Sky blue + sun amber

## Layout

Landing page pattern: Hero-Centric Design
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: N/A - Utility focused

## Reasoning

- Recommended pattern: Hero-Centric Design
- Color mood: Atmospheric gradients (sky blue → sunset → storm grey) + temp scale
- Typography mood: Modern + Clear hierarchy
- Key effects: Backdrop blur (10-20px) + Translucent overlays
- Decision rules: {"if_low_performance":["style:flat-design"]}
- Anti-patterns: Inconsistent styling + Poor contrast ratios
- Severity: HIGH

## Key considerations

Location auto-detect. Hourly horizontal scroll + daily/weekly list. Animated weather icons. Air quality index. UV/wind/humidity chips. Radar map overlay. Widget-friendly layout.
