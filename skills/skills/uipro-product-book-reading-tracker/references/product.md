# Book & Reading Tracker

Category: Lifestyle

Keywords: book, reading, tracker, goodreads, library, shelf, progress, review, notes, goal, literature

## Styles

Primary (combine them):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- E-Ink / Paper: `uipro-e-ink-paper` — [specification](../uipro-e-ink-paper/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

## Palette

Focus: Warm paper white + ink brown + reading progress green + book cover colors

| Token | Color |
|---|---|
| background | #FFFBEB |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F6F6F6 |
| muted-foreground | #475569 |
| border | #EEEDED |
| primary | #78716C |
| primary-foreground | #FFFFFF |
| secondary | #92400E |
| secondary-foreground | #FFFFFF |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #78716C |

Notes: Book brown + page amber

## Layout

Landing page pattern: Social Proof-Focused + Feature-Rich
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: N/A - Library focused

## Reasoning

- Recommended pattern: Social Proof-Focused + Feature-Rich
- Color mood: Warm paper white + ink brown + reading progress green + book cover colors
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle hover 200ms + Smooth transitions + Clean
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

Barcode scan to add. Progress percentage. Annual reading goal. Notes and quotes. Friends activity. Genre stats.
