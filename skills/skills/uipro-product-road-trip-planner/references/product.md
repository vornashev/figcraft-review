# Road Trip Planner

Category: Travel

Keywords: road, trip, drive, route, planner, travel, stop, map, adventure, scenic, car, wanderlog

## Styles

Primary (combine them):
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)
- Organic Biophilic: `uipro-organic-biophilic` — [specification](../uipro-organic-biophilic/references/style.md)

Secondary (alternatives):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

## Palette

Focus: Adventure warm sunset orange + map teal + stop markers + road neutral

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
| secondary | #0891B2 |
| secondary-foreground | #000000 |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #EA580C |

Notes: Adventure orange + map teal

## Layout

Landing page pattern: Storytelling-Driven + Hero-Centric
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: N/A - Trip focused

## Reasoning

- Recommended pattern: Storytelling-Driven + Hero-Centric
- Color mood: Adventure warm sunset orange + map teal + stop markers + road neutral
- Typography mood: Elegant + Gradient-friendly
- Key effects: Flowing gradients 8-12s + Color morphing
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Inconsistent styling + Poor contrast ratios
- Severity: HIGH

## Key considerations

Route planning with stops. Point-of-interest discovery. Gas/food/hotel along route. Offline maps. Trip sharing.
