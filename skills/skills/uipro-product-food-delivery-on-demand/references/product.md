# Food Delivery / On-Demand

Category: Food & Restaurant

Keywords: delivery, food, order, uber-eats, doordash, takeout, on-demand, courier

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Appetizing warm (orange/red) + trust blue + map accent

| Token | Color |
|---|---|
| background | #FFF7ED |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FDF4F0 |
| muted-foreground | #475569 |
| border | #FCEAE1 |
| primary | #EA580C |
| primary-foreground | #000000 |
| secondary | #F97316 |
| secondary-foreground | #000000 |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #EA580C |

Notes: Appetizing orange + trust blue

## Layout

Landing page pattern: Hero-Centric Design + Feature-Rich
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: Real-Time Monitoring + Map

## Reasoning

- Recommended pattern: Hero-Centric Design + Feature-Rich
- Color mood: Appetizing warm (orange/red) + trust blue + map accent
- Typography mood: Energetic + Bold + Large
- Key effects: Scroll animations + Parallax + Page transitions
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Muted colors + Low energy
- Severity: HIGH

## Key considerations

Restaurant cards with ratings. Menu category horizontal scroll. Cart bottom sheet. Real-time map tracking + driver ETA. Order status stepper. Rating post-delivery.
