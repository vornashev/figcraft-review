# Medication & Pill Reminder

Category: Healthcare

Keywords: medication, pill, reminder, dose, schedule, prescription, drug, health, medisafe, refill

## Styles

Primary (combine them):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

## Palette

Focus: Medical trust blue + missed alert red + taken green + clean white

| Token | Color |
|---|---|
| background | #F0F9FF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #EFF7FB |
| muted-foreground | #475569 |
| border | #E0F0F8 |
| primary | #0284C7 |
| primary-foreground | #000000 |
| secondary | #0891B2 |
| secondary-foreground | #000000 |
| accent | #DC2626 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0284C7 |

Notes: Medical blue + alert red

## Layout

Landing page pattern: Trust & Authority + Feature-Rich
- Section Order: Hero (mission/credibility) > Proof (logos, certs, stats) > Solution overview > Clear CTA path
- Primary CTA Placement: Contact Sales / Get Quote (primary) + Nav
- Color Strategy: Navy/Grey corporate. Trust blue. Accent for CTA only.
- Recommended Effects: Logo carousel, stat counters, testimonial strip
- Conversion Optimization: Security badges. Case studies. Transparent pricing. Low-friction form. Provide pause/stop and stop the logo carousel on focus, hover, and reduced motion. Previous/next controls provide the keyboard equivalent; pause offscreen/hidden and render a static logo set under reduced motion.

Dashboard style: N/A - Schedule focused

## Reasoning

- Recommended pattern: Trust & Authority + Feature-Rich
- Color mood: Medical trust blue + missed alert red + taken green + clean white
- Typography mood: Bold + Clean + Sans-serif
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Complex shadows + 3D effects + Color-only indicators
- Severity: HIGH

## Key considerations

Multi-medication schedule. Caregiver sharing. Refill reminders. Drug interaction warnings. Large touch targets.
