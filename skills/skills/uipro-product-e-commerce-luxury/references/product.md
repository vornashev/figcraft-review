# E-commerce Luxury

Category: E-commerce

Keywords: buy, commerce, e, ecommerce, elegant, exclusive, high-end, luxury, premium, products, retail, sell, shop, store

## Styles

Primary (combine them):
- Liquid Glass: `uipro-liquid-glass` — [specification](../uipro-liquid-glass/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

Secondary (alternatives):
- 3D & Hyperrealism: `uipro-3d-and-hyperrealism` — [specification](../uipro-3d-and-hyperrealism/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

Conditional (see the decision rules):
- 3D & Hyperrealism: `uipro-3d-and-hyperrealism` — [specification](../uipro-3d-and-hyperrealism/references/style.md)

## Palette

Focus: Premium colors + minimal accent

| Token | Color |
|---|---|
| background | #FAFAF9 |
| foreground | #0C0A09 |
| card | #FFFFFF |
| card-foreground | #0C0A09 |
| muted | #E8ECF0 |
| muted-foreground | #475569 |
| border | #D6D3D1 |
| primary | #1C1917 |
| primary-foreground | #FFFFFF |
| secondary | #44403C |
| secondary-foreground | #FFFFFF |
| accent | #A16207 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #1C1917 |

Notes: Premium dark + gold accent [Accent adjusted from #CA8A04]

## Layout

Landing page pattern: Feature-Rich Showcase
- Section Order: Hero (value prop) > Feature grid/cards (4-6) > Use cases or benefits > Social proof or logos > CTA
- Primary CTA Placement: Hero (sticky) + After features + Bottom
- Color Strategy: Brand primary + card bg #FAFAFA. Feature icons accent. CTA contrasting.
- Recommended Effects: Feature card hover lift, scroll reveal, icon micro-interactions
- Conversion Optimization: Clear feature hierarchy. One key message per card. Strong CTA repetition.

Dashboard style: Sales Intelligence Dashboard

## Reasoning

- Recommended pattern: Feature-Rich Showcase
- Color mood: Premium colors + Minimal accent
- Typography mood: Elegant + Refined typography
- Key effects: Chromatic aberration + Fluid animations (400-600ms)
- Decision rules: {"if_checkout":["constraint:emphasize-trust"],"if_hero_needed":["style:3d-and-hyperrealism"]}
- Anti-patterns: Vibrant & Block-based + Playful colors
- Severity: HIGH

## Key considerations

Elegance & sophistication. Premium materials.
