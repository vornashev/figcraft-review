# Patent / IP Database

Category: Legal

Keywords: patent, intellectual-property, trademark, prior-art, uspto, wipo, invention, ip-portfolio, patent-search, claims

## Styles

Primary (combine them):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Editorial Grid / Magazine: `uipro-editorial-grid-magazine` — [specification](../uipro-editorial-grid-magazine/references/style.md)
- Data-Dense Dashboard: `uipro-data-dense-dashboard` — [specification](../uipro-data-dense-dashboard/references/style.md)

## Palette

Focus: Formal neutral + patent type chips + status badges (granted/pending/rejected)

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #1E293B |
| card | #FFFFFF |
| card-foreground | #1E293B |
| muted | #EAEFF3 |
| muted-foreground | #475569 |
| border | #E2E8F0 |
| primary | #475569 |
| primary-foreground | #FFFFFF |
| secondary | #64748B |
| secondary-foreground | #FFFFFF |
| accent | #A16207 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #475569 |

Notes: Formal neutral + patent type chips + status badges

## Layout

Landing page pattern: Search-First + Results Grid

Dashboard style: N/A - Search focused

## Reasoning

- Recommended pattern: Marketplace / Directory
- Color mood: Formal neutral + patent type chips + status badges
- Typography mood: Formal + Search-friendly typography
- Key effects: Full-text search highlight + citation graph
- Decision rules: {"must_have":["constraint:full-text-search","constraint:classification-tree","constraint:citation-graph","constraint:prior-art-comparison","constraint:legal-status-tracker"],"if_data_heavy":["constraint:virtualize-lists"],"if_trust_needed":["constraint:prioritize-clarity"]}
- Anti-patterns: No search + no citation graph + visual clutter
- Severity: HIGH
- Reasoning: IP discovery depends on precise search, citation context, and legal-status visibility

## Key considerations

Full-text patent search. Classification tree. Citation graph. Prior art comparison. Patent family view. PDF download. Legal status tracker.
