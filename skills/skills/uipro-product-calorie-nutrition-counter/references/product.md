# Calorie & Nutrition Counter

Category: Healthcare

Keywords: calorie, nutrition, food, diet, macro, protein, carb, fat, log, fitness, myfitnesspal

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)

## Palette

Focus: Healthy green + macro colors (protein blue, carb orange, fat yellow) + progress circle

| Token | Color |
|---|---|
| background | #ECFDF5 |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F0F8F6 |
| muted-foreground | #475569 |
| border | #E1F2ED |
| primary | #059669 |
| primary-foreground | #000000 |
| secondary | #10B981 |
| secondary-foreground | #000000 |
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #059669 |

Notes: Healthy green + macro orange

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: Healthcare Analytics

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Social Proof
- Color mood: Healthy green + macro colors (protein blue, carb orange, fat yellow) + progress circle
- Typography mood: Bold + Clean + Sans-serif
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Complex shadows + 3D effects + Muted colors + Low energy
- Severity: HIGH

## Key considerations

Barcode scanner food log. Large database. Macro goals. Restaurant lookup. Recipe builder. AI photo food logging.
