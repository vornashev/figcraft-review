# Mental Health App

Category: Healthcare

Keywords: app, health, mental

## Styles

Primary (combine them):
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

Secondary (alternatives):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

## Palette

Focus: Calm Pastels + Trust colors

| Token | Color |
|---|---|
| background | #FAF5FF |
| foreground | #4C1D95 |
| card | #FFFFFF |
| card-foreground | #4C1D95 |
| muted | #EDEFF9 |
| muted-foreground | #475569 |
| border | #EDE9FE |
| primary | #8B5CF6 |
| primary-foreground | #000000 |
| secondary | #C4B5FD |
| secondary-foreground | #0F172A |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #8B5CF6 |

Notes: Calming lavender + wellness green [Accent adjusted from #10B981]

## Layout

Landing page pattern: Social Proof-Focused
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: Healthcare Analytics

## Reasoning

- Recommended pattern: Social Proof-Focused
- Color mood: Calm Pastels + Trust colors
- Typography mood: Calming + Readable typography
- Key effects: Soft press + Breathing animations
- Decision rules: {"must_have":["constraint:privacy-first"],"if_meditation":["constraint:add-breathing-animation"]}
- Anti-patterns: Bright neon + Motion overload
- Severity: HIGH

## Key considerations

Calming aesthetics. Privacy-first. Crisis resources. Progress tracking. Accessibility mandatory.
