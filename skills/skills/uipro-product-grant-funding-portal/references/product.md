# Grant / Funding Portal

Category: Public & Non-profit

Keywords: grant, funding, rfp, proposal, research-grant, foundation, fellowship, award, application-portal, funding-opportunity

## Styles

Primary (combine them):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)

## Palette

Focus: Institution navy + funding green + deadline red + neutral white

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

Notes: Institution navy + funding green + deadline urgency

## Layout

Landing page pattern: Opportunity Grid + Search

Dashboard style: Application Tracking Dashboard

## Reasoning

- Recommended pattern: Marketplace / Directory
- Color mood: Institution navy + funding green + deadline red + neutral white
- Typography mood: Formal + Clear typography
- Key effects: Deadline countdown + status tracking
- Decision rules: {"must_have":["constraint:opportunity-cards","constraint:eligibility-checker","constraint:deadline-countdown","constraint:application-wizard","constraint:status-tracker"],"if_trust_needed":["constraint:prioritize-clarity"],"if_conversion_focused":["constraint:add-urgency-colors"]}
- Anti-patterns: No deadlines + no eligibility clarity + buried docs
- Severity: HIGH
- Reasoning: funding portals need deadline visibility, eligibility clarity, and a strong evidence trail

## Key considerations

Funding opportunity cards. Eligibility checker. Deadline countdown. Application form wizard. Document checklist. Review status tracker. Award announcement feed.
