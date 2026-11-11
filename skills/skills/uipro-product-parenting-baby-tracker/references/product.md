# Parenting & Baby Tracker

Category: Lifestyle

Keywords: baby, parenting, child, feeding, sleep, diaper, milestone, family, newborn

## Styles

Primary (combine them):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

Secondary (alternatives):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Soft pastels (baby pink/sky blue/mint/peach) + warm accents

| Token | Color |
|---|---|
| background | #FDF2F8 |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FDF4F8 |
| muted-foreground | #475569 |
| border | #FCE9F2 |
| primary | #EC4899 |
| primary-foreground | #000000 |
| secondary | #F472B6 |
| secondary-foreground | #000000 |
| accent | #0284C7 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #EC4899 |

Notes: Soft pink + trust blue

## Layout

Landing page pattern: Social Proof-Focused + Trust
- Section Order: Hero (mission/credibility) > Proof (logos, certs, stats) > Solution overview > Clear CTA path
- Primary CTA Placement: Contact Sales / Get Quote (primary) + Nav
- Color Strategy: Navy/Grey corporate. Trust blue. Accent for CTA only.
- Recommended Effects: Logo carousel, stat counters, testimonial strip
- Conversion Optimization: Security badges. Case studies. Transparent pricing. Low-friction form. Provide pause/stop and stop the logo carousel on focus, hover, and reduced motion. Previous/next controls provide the keyboard equivalent; pause offscreen/hidden and render a static logo set under reduced motion.

Dashboard style: User Behavior Analytics

## Reasoning

- Recommended pattern: Social Proof-Focused + Trust
- Color mood: Soft pastels (baby pink/sky blue/mint/peach) + warm accents
- Typography mood: Playful + Rounded + Friendly
- Key effects: Multi-layer shadows + Spring bounce + Soft press 200ms
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Inconsistent styling + Poor contrast ratios
- Severity: HIGH

## Key considerations

Feed/sleep/diaper quick-log buttons. Growth percentile chart. Milestone timeline with photos. Multiple child profiles. Partner invite + shared access. Pediatric reference. One-handed operation.
