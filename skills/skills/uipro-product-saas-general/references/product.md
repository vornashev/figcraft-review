# SaaS (General)

Category: SaaS

Keywords: app, b2b, cloud, general, saas, software, subscription

## Styles

Primary (combine them):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Conditional (see the decision rules):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Trust blue + accent contrast

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #1E293B |
| card | #FFFFFF |
| card-foreground | #1E293B |
| muted | #E9EFF8 |
| muted-foreground | #475569 |
| border | #E2E8F0 |
| primary | #2563EB |
| primary-foreground | #FFFFFF |
| secondary | #3B82F6 |
| secondary-foreground | #000000 |
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Trust blue + orange CTA contrast [Accent adjusted from #F97316]

## Layout

Landing page pattern: Hero + Features + CTA
- Section Order: Hero with headline/image > Value prop > Key features (3-5) > CTA section > Footer
- Primary CTA Placement: Hero (sticky) + Bottom
- Color Strategy: Hero: Brand primary or vibrant. Features: Card bg #FAFAFA. CTA: Contrasting accent color
- Recommended Effects: Hero parallax, feature card hover lift, CTA glow on hover
- Conversion Optimization: Deep CTA placement. For CTA label text, verify at least 4.5:1 against the button fill; use 7:1 only when the product explicitly targets AAA normal-text contrast. Keep focus and component boundaries independently visible. Disable hero parallax under reduced motion and render its static final state.

Dashboard style: Data-Dense + Real-Time Monitoring

## Reasoning

- Recommended pattern: Hero + Features + CTA
- Color mood: Trust blue + Accent contrast
- Typography mood: Professional + Hierarchy
- Key effects: Subtle hover (200-250ms) + Smooth transitions
- Decision rules: {"if_ux_focused":["style:minimalism-and-swiss-style"],"if_data_heavy":["style:glassmorphism"]}
- Anti-patterns: Excessive animation + Dark mode by default
- Severity: HIGH

## Key considerations

Balance modern feel with clarity. Focus on CTAs.
