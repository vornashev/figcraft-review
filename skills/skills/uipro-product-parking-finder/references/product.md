# Parking Finder

Category: Travel

Keywords: parking, spot, finder, map, pay, meter, garage, location, car, reserve, spothero

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

Secondary (alternatives):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

Conditional (see the decision rules):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Trust blue + available green + occupied red + map neutral

| Token | Color |
|---|---|
| background | #F0F9FF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F1F5FD |
| muted-foreground | #475569 |
| border | #E4ECFC |
| primary | #2563EB |
| primary-foreground | #FFFFFF |
| secondary | #059669 |
| secondary-foreground | #000000 |
| accent | #DC2626 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Available blue/green + occupied red

## Layout

Landing page pattern: Conversion-Optimized + Feature-Rich
- Section Order: Hero > Step 1 (problem) > Step 2 (solution) > Step 3 (action) > CTA progression
- Primary CTA Placement: Each step: mini-CTA. Final: main CTA
- Color Strategy: Step colors: 1 (Red/Problem), 2 (Orange/Process), 3 (Green/Solution). CTA: Brand color
- Recommended Effects: Step number animations, progress bar fill, step transitions smooth scroll
- Conversion Optimization: Progressive disclosure. Show only essential info per step. Use progress indicators. Multiple CTAs.

Dashboard style: Real-Time Monitoring + Map

## Reasoning

- Recommended pattern: Conversion-Optimized + Feature-Rich
- Color mood: Trust blue + available green + occupied red + map neutral
- Typography mood: Professional + Clean hierarchy
- Key effects: Backdrop blur (10-20px) + Translucent overlays
- Decision rules: {"if_low_performance":["style:flat-design"],"if_conversion_focused":["constraint:add-urgency-colors"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

Real-time availability. In-app navigation. Payment integration. Parking timer alert. Favorite spots. Street vs garage.
