# Meditation & Mindfulness

Category: Healthcare

Keywords: meditation, mindfulness, calm, breathe, wellness, relaxation, sleep, headspace

## Styles

Primary (combine them):
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

Secondary (alternatives):
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Ultra-calm pastels (lavender/sage/sky) + breathing animation gradient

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
| secondary | #8B5CF6 |
| secondary-foreground | #000000 |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Calm lavender + mindful green

## Layout

Landing page pattern: Storytelling-Driven + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: User Behavior Analytics

## Reasoning

- Recommended pattern: Storytelling-Driven + Social Proof
- Color mood: Ultra-calm pastels (lavender/sage/sky) + breathing animation gradient
- Typography mood: Subtle + Soft + Monochromatic
- Key effects: Dual shadows (light+dark) + Soft press 150ms
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Inconsistent styling + Poor contrast ratios
- Severity: HIGH

## Key considerations

Breathing circle animation. Session duration picker. Ambient sound mixer. Streak/consistency tracking. Guided audio player. Sleep timer. Minimal chrome. Slow easing transitions only.
