# Hyperlocal Services

Category: Real Estate

Keywords: hyperlocal, local, neighborhood, nearby, community, nearby, zip, map, local-business, geo-target, city

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Location markers + Trust colors

| Token | Color |
|---|---|
| background | #ECFDF5 |
| foreground | #064E3B |
| card | #FFFFFF |
| card-foreground | #064E3B |
| muted | #E8F1F3 |
| muted-foreground | #475569 |
| border | #A7F3D0 |
| primary | #059669 |
| primary-foreground | #000000 |
| secondary | #10B981 |
| secondary-foreground | #0F172A |
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #059669 |

Notes: Location green + action orange [Accent adjusted from #F97316]

## Layout

Landing page pattern: Conversion-Optimized
- Section Order: Hero > Step 1 (problem) > Step 2 (solution) > Step 3 (action) > CTA progression
- Primary CTA Placement: Each step: mini-CTA. Final: main CTA
- Color Strategy: Step colors: 1 (Red/Problem), 2 (Orange/Process), 3 (Green/Solution). CTA: Brand color
- Recommended Effects: Step number animations, progress bar fill, step transitions smooth scroll
- Conversion Optimization: Progressive disclosure. Show only essential info per step. Use progress indicators. Multiple CTAs.

Dashboard style: Drill-Down Analytics + Map

## Reasoning

- Recommended pattern: Conversion + Feature-Rich
- Color mood: Location markers + Trust colors
- Typography mood: Clear + Functional typography
- Key effects: Map hover + Provider card reveals
- Decision rules: {"must_have":["constraint:map-integration","constraint:booking-system"]}
- Anti-patterns: No map + Hidden reviews
- Severity: HIGH

## Key considerations

Map integration. Service categories. Provider profiles. Booking system. Reviews.
