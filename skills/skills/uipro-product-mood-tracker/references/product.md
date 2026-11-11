# Mood Tracker

Category: Healthcare

Keywords: mood, emotion, feeling, mental, daily, journal, wellbeing, check-in, log, track, daylio

## Styles

Primary (combine them):
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)

## Palette

Focus: Emotion gradient (blue sad to yellow happy) + pastel per mood + insight accent

| Token | Color |
|---|---|
| background | #FAF5FF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F7F3FD |
| muted-foreground | #475569 |
| border | #EFE7FC |
| primary | #7C3AED |
| primary-foreground | #FFFFFF |
| secondary | #6366F1 |
| secondary-foreground | #000000 |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Mood purple + insight amber

## Layout

Landing page pattern: Storytelling-Driven + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: N/A - Mood chart focused

## Reasoning

- Recommended pattern: Storytelling-Driven + Social Proof
- Color mood: Emotion gradient (blue sad to yellow happy) + pastel per mood + insight accent
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle hover 200ms + Smooth transitions + Clean
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

One-tap daily check-in. Emotion wheel selector. Mood calendar heatmap. Pattern insights. Export and share.
