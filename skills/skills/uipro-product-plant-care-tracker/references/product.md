# Plant Care Tracker

Category: Lifestyle

Keywords: plant, care, water, garden, tracker, reminder, species, photo, grow, health, planta

## Styles

Primary (combine them):
- Organic Biophilic: `uipro-organic-biophilic` — [specification](../uipro-organic-biophilic/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

Secondary (alternatives):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Nature greens + earth brown + sunny yellow reminder + water blue

| Token | Color |
|---|---|
| background | #F0FDF4 |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F0F7F3 |
| muted-foreground | #475569 |
| border | #E2EFE7 |
| primary | #15803D |
| primary-foreground | #FFFFFF |
| secondary | #059669 |
| secondary-foreground | #000000 |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #15803D |

Notes: Nature green + sun yellow

## Layout

Landing page pattern: Storytelling-Driven + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: N/A - Plant collection focused

## Reasoning

- Recommended pattern: Storytelling-Driven + Social Proof
- Color mood: Nature greens + earth brown + sunny yellow reminder + water blue
- Typography mood: Warm + Humanist + Natural
- Key effects: Rounded 16-24px + Natural shadows + Flowing SVG
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Inconsistent styling + Poor contrast ratios
- Severity: HIGH

## Key considerations

Plant database with care guides. Watering reminders. Growth photo timeline. AI health diagnosis. Collection sharing.
