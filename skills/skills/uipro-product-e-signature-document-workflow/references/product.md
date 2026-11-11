# E-signature / Document Workflow

Category: Legal

Keywords: esignature, e-sign, docusign, digital-signature, document-workflow, approval-chain, contract-signing, signing-ceremony

## Styles

Primary (combine them):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Trust navy + signature green + pending amber + neutral grey

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #E9EEF5 |
| muted-foreground | #475569 |
| border | #CBD5E1 |
| primary | #1E3A5F |
| primary-foreground | #FFFFFF |
| secondary | #2563EB |
| secondary-foreground | #FFFFFF |
| accent | #16A34A |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #1E3A5F |

Notes: Trust navy + signature green + audit trail

## Layout

Landing page pattern: Feature-Rich Showcase + Conversion

Dashboard style: Document Pipeline Dashboard

## Reasoning

- Recommended pattern: Enterprise Gateway
- Color mood: Trust navy + signature green + pending amber + neutral grey
- Typography mood: Professional + Document-readable typography
- Key effects: Signature placement highlights + audit trail states
- Decision rules: {"must_have":["constraint:document-preview","constraint:signature-placement","constraint:multi-signer-flow","constraint:audit-trail","constraint:compliance-badges"],"if_trust_needed":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Confusing signing flow + weak audit trail + hidden consent
- Severity: HIGH
- Reasoning: signing flows live on trust, legibility, and irreversible action clarity

## Key considerations

Document preview with annotation. Signature placement UI. Multi-signer workflow. Audit trail. Compliance badges. Mobile signing. Expiry reminders.
