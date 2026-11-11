# Government Portal / Civic Services

Category: Public & Non-profit

Keywords: government-portal, civic-services, city-hall, permit-application, tax-payment, voter-registration, public-records, municipal-online

## Styles

Primary (combine them):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Inclusive Design: `uipro-inclusive-design` — [specification](../uipro-inclusive-design/references/style.md)

Secondary (alternatives):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Inclusive Design: `uipro-inclusive-design` — [specification](../uipro-inclusive-design/references/style.md)

## Palette

Focus: Professional blue + accessibility high contrast + service category colors

| Token | Color |
|---|---|
| background | #EFF6FF |
| foreground | #1E3A8A |
| card | #FFFFFF |
| card-foreground | #1E3A8A |
| muted | #E9EFF5 |
| muted-foreground | #475569 |
| border | #BFDBFE |
| primary | #1E40AF |
| primary-foreground | #FFFFFF |
| secondary | #3B82F6 |
| secondary-foreground | #000000 |
| accent | #16A34A |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #1E40AF |

Notes: Professional blue + service green + accessibility

## Layout

Landing page pattern: Service Directory + Search

Dashboard style: N/A - Service focused

## Reasoning

- Recommended pattern: Enterprise Gateway
- Color mood: Professional blue + accessibility high contrast + service category colors
- Typography mood: Clear + Large typography
- Key effects: Skip-link focus states + save-progress forms
- Decision rules: {"must_have":["constraint:plain-language-copy","constraint:service-a-z","constraint:save-progress","constraint:document-upload","constraint:appointment-booking"],"if_trust_needed":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Ornate design + low contrast + motion effects + AI purple/pink gradients
- Severity: HIGH
- Reasoning: civic flows must stay plain, accessible, and resilient for interrupted form completion

## Key considerations

Multilingual toggle. Service A-Z index. Form wizard with save-progress. Document upload. Appointment booking. Status tracker. WCAG AAA. Plain language.
