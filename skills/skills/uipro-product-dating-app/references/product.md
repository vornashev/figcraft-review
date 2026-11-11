# Dating App

Category: Social & Community

Keywords: app, dating

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Warm + Romantic (Pink/Red gradients)

| Token | Color |
|---|---|
| background | #FFF1F2 |
| foreground | #881337 |
| card | #FFFFFF |
| card-foreground | #881337 |
| muted | #F0ECF2 |
| muted-foreground | #475569 |
| border | #FECDD3 |
| primary | #E11D48 |
| primary-foreground | #FFFFFF |
| secondary | #FB7185 |
| secondary-foreground | #0F172A |
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #E11D48 |

Notes: Romantic rose + warm orange [Accent adjusted from #F97316]

## Layout

Landing page pattern: Social Proof-Focused
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: User Behavior Analytics

## Reasoning

- Recommended pattern: Social Proof + Feature-Rich
- Color mood: Warm + Romantic (Pink/Red gradients)
- Typography mood: Modern + Friendly typography
- Key effects: Profile card swipe + Match animations
- Decision rules: {"must_have":["constraint:profile-cards","constraint:safety-features"]}
- Anti-patterns: Generic profiles + No safety
- Severity: HIGH

## Key considerations

Profile cards. Swipe interactions. Match animations. Safety features. Video chat.
