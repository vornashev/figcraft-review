# E-commerce

Category: E-commerce

Keywords: buy, commerce, e, ecommerce, products, retail, sell, shop, store

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Conditional (see the decision rules):
- Liquid Glass: `uipro-liquid-glass` — [specification](../uipro-liquid-glass/references/style.md)

## Palette

Focus: Brand primary + success green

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

Notes: Success green + urgency orange [Accent adjusted from #F97316]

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
- Color mood: Brand primary + Success green
- Typography mood: Engaging + Clear hierarchy
- Key effects: Card hover lift (200ms) + Scale effect
- Decision rules: {"if_luxury":["style:liquid-glass"],"if_conversion_focused":["constraint:add-urgency-colors"]}
- Anti-patterns: Flat design without depth + Text-heavy pages
- Severity: HIGH

## Key considerations

Engagement & conversions. High visual hierarchy.
