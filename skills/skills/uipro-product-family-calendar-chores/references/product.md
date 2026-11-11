# Family Calendar & Chores

Category: Productivity

Keywords: family, calendar, chores, tasks, household, shared, kids, schedule, cozi, organize, member

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)

Secondary (alternatives):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

## Palette

Focus: Warm playful + member color coding + chore completion green

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F1F5FD |
| muted-foreground | #475569 |
| border | #E4ECFC |
| primary | #2563EB |
| primary-foreground | #FFFFFF |
| secondary | #059669 |
| secondary-foreground | #000000 |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Family blue + chore green

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: N/A - Family hub focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Social Proof
- Color mood: Warm playful + member color coding + chore completion green
- Typography mood: Playful + Rounded + Friendly
- Key effects: Multi-layer shadows + Spring bounce + Soft press 200ms
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Complex shadows + 3D effects
- Severity: HIGH

## Key considerations

Member color coding. Chore assignment rotation. Recurring events. Shared shopping list. Allowance tracking.
