# Calculator & Unit Converter

Category: Productivity

Keywords: calculator, converter, unit, math, currency, measurement, scientific, formula, percentage

## Styles

Primary (combine them):
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

## Palette

Focus: Dark functional + orange operation keys + clear button hierarchy

| Token | Color |
|---|---|
| background | #1C1917 |
| foreground | #FFFFFF |
| card | #262321 |
| card-foreground | #FFFFFF |
| muted | #2C1E16 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #EA580C |
| primary-foreground | #000000 |
| secondary | #F97316 |
| secondary-foreground | #000000 |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #EA580C |

Notes: Operation orange on dark

## Layout

Landing page pattern: Minimal & Direct
- Section Order: Hero headline > Short description > Benefit bullets (3 max) > CTA > Footer
- Primary CTA Placement: Center, large CTA button
- Color Strategy: Minimalist: Brand + white #FFFFFF + accent. Verify CTA label text against its button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Minimal hover effects. Smooth scroll. CTA scale on hover (subtle)
- Conversion Optimization: Single CTA focus. Large typography. Lots of whitespace. No nav clutter. Mobile-first.

Dashboard style: N/A - Utility focused

## Reasoning

- Recommended pattern: Minimal & Direct
- Color mood: Dark functional + orange operation keys + clear button hierarchy
- Typography mood: Professional + Clean hierarchy
- Key effects: Dual shadows (light+dark) + Soft press 150ms
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

Scientific mode toggle. Live currency rates. Calculation history. Widget support. Gesture input.
