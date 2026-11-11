# Testimonial & Social Proof Widget

Category: E-commerce

Keywords: testimonial, social-proof, wall-of-love, customer-quote, case-study, review-widget, trust-signal, user-story

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

## Palette

Focus: Brand primary + quote accent + star gold + verified blue

| Token | Color |
|---|---|
| background | #FAF5FF |
| foreground | #4C1D95 |
| card | #FFFFFF |
| card-foreground | #4C1D95 |
| muted | #ECEEF9 |
| muted-foreground | #475569 |
| border | #DDD6FE |
| primary | #7C3AED |
| primary-foreground | #FFFFFF |
| secondary | #A78BFA |
| secondary-foreground | #0F172A |
| accent | #F59E0B |
| accent-foreground | #0F172A |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Trust purple + quote gold + verified blue

## Layout

Landing page pattern: Wall-of-Love Grid

Dashboard style: Engagement Analytics Dashboard

## Reasoning

- Recommended pattern: Hero + Testimonials + CTA
- Color mood: Brand primary + quote accent + star gold + verified blue
- Typography mood: Readable + Social-proof typography
- Key effects: Card carousel + photo/video cards
- Decision rules: {"must_have":["constraint:testimonial-cards","constraint:star-ratings","constraint:video-testimonials","constraint:case-study-summaries","constraint:embed-code"],"if_trust_needed":["constraint:add-testimonials"],"if_conversion_focused":["constraint:increase-playfulness"]}
- Anti-patterns: No evidence badges + static layout + tiny media
- Severity: MEDIUM
- Reasoning: social proof widgets exist to compress trust into a quick, embeddable read

## Key considerations

Testimonial cards with photo. Star ratings. Video testimonials. Case study summaries. Filter by industry/product. Embeddable widget code. Auto-rotate carousel.
