# Healthcare App

Category: Healthcare

Keywords: app, clinic, health, healthcare, medical, patient

## Styles

Primary (combine them):
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

Secondary (alternatives):
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)

## Palette

Focus: Calm blue + health green + trust

| Token | Color |
|---|---|
| background | #ECFEFF |
| foreground | #164E63 |
| card | #FFFFFF |
| card-foreground | #164E63 |
| muted | #E8F1F6 |
| muted-foreground | #475569 |
| border | #A5F3FC |
| primary | #0891B2 |
| primary-foreground | #000000 |
| secondary | #22D3EE |
| secondary-foreground | #0F172A |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0891B2 |

Notes: Calm cyan + health green

## Layout

Landing page pattern: Social Proof-Focused
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: User Behavior Analytics

## Reasoning

- Recommended pattern: Social Proof-Focused
- Color mood: Calm blue + Health green
- Typography mood: Readable + Large type (16px+)
- Key effects: Soft box-shadow + Smooth press (150ms)
- Decision rules: {"must_have":["constraint:wcag-aaa-compliance"],"if_medication":["constraint:red-alert-colors"]}
- Anti-patterns: Bright neon colors + Motion-heavy animations + AI purple/pink gradients
- Severity: HIGH

## Key considerations

Accessibility mandatory. Calming aesthetic.
