# Invoice & Billing Tool

Category: Fintech/Crypto

Keywords: invoice, billing, payment, receipt, freelance, estimate, quote, accounting

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Professional navy + paid green + overdue red + neutral grey

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F1F3F5 |
| muted-foreground | #475569 |
| border | #E4E7EB |
| primary | #1E3A5F |
| primary-foreground | #FFFFFF |
| secondary | #2563EB |
| secondary-foreground | #FFFFFF |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #1E3A5F |

Notes: Navy professional + paid green

## Layout

Landing page pattern: Conversion-Optimized + Trust
- Section Order: Hero (mission/credibility) > Proof (logos, certs, stats) > Solution overview > Clear CTA path
- Primary CTA Placement: Contact Sales / Get Quote (primary) + Nav
- Color Strategy: Navy/Grey corporate. Trust blue. Accent for CTA only.
- Recommended Effects: Logo carousel, stat counters, testimonial strip
- Conversion Optimization: Security badges. Case studies. Transparent pricing. Low-friction form. Provide pause/stop and stop the logo carousel on focus, hover, and reduced motion. Previous/next controls provide the keyboard equivalent; pause offscreen/hidden and render a static logo set under reduced motion.

Dashboard style: Financial Dashboard

## Reasoning

- Recommended pattern: Conversion-Optimized + Trust
- Color mood: Professional navy + paid green + overdue red + neutral grey
- Typography mood: Professional + Clean hierarchy
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_conversion_focused":["constraint:add-urgency-colors"]}
- Anti-patterns: Excessive decoration + Complex shadows + 3D effects
- Severity: HIGH

## Key considerations

Invoice template with line items. Tax/discount calculation. Status badges (Draft/Sent/Paid/Overdue). PDF export + share. Payment link generation. Client address book. Recurring invoices.
