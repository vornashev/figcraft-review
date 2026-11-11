# Patient Portal / Health Records

Category: Healthcare

Keywords: patient-portal, health-records, ehr, emr, mychart, lab-results, prescription-refill, medical-history, test-results, care-team

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Clinical blue + health green + alert red + calm white + accessible contrast

| Token | Color |
|---|---|
| background | #F0F9FF |
| foreground | #0C4A6E |
| card | #FFFFFF |
| card-foreground | #0C4A6E |
| muted | #E8F2F8 |
| muted-foreground | #475569 |
| border | #BAE6FD |
| primary | #0284C7 |
| primary-foreground | #000000 |
| secondary | #0891B2 |
| secondary-foreground | #000000 |
| accent | #16A34A |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0284C7 |

Notes: Clinical blue + health green + alert red

## Layout

Landing page pattern: Health Summary Dashboard

Dashboard style: Healthcare Analytics

## Reasoning

- Recommended pattern: Trust & Authority + Conversion
- Color mood: Clinical blue + health green + alert red + calm white + accessible contrast
- Typography mood: Professional + Readable typography
- Key effects: Labs timeline + message status states
- Decision rules: {"must_have":["constraint:lab-results-timeline","constraint:medication-list","constraint:appointment-scheduling","constraint:message-care-team","constraint:family-access"],"if_trust_needed":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Confusing booking + low contrast + missing lab hierarchy
- Severity: HIGH
- Reasoning: health records need trust, hierarchy, and fast access to the next actionable item

## Key considerations

Labs and results timeline. Medication list with refill. Appointment scheduling. Message care team. Immunization records. Allergy alerts. Family access proxy.
