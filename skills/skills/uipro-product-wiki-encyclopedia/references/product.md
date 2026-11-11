# Wiki / Encyclopedia

Category: Developer Tools

Keywords: wiki, encyclopedia, knowledge, article, reference, wikipedia, documentation, collaborative, edit, version, citation

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Clean white + link blue + heading hierarchy + citation grey

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #1E40AF |
| card | #FFFFFF |
| card-foreground | #1E40AF |
| muted | #E9EEF5 |
| muted-foreground | #475569 |
| border | #BFDBFE |
| primary | #1E3A8A |
| primary-foreground | #FFFFFF |
| secondary | #3B82F6 |
| secondary-foreground | #000000 |
| accent | #7C3AED |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #1E3A8A |

Notes: Knowledge blue + link purple + clean white

## Layout

Landing page pattern: Search-First + Hierarchical Navigation

Dashboard style: N/A - Reference focused

## Reasoning

- Recommended pattern: FAQ/Documentation Landing
- Color mood: Clean white + link blue + heading hierarchy + citation grey
- Typography mood: Clear + Hierarchical typography
- Key effects: Table of contents sticky nav + search highlight
- Decision rules: {"must_have":["constraint:full-text-search","constraint:toc-sidebar","constraint:edit-history","constraint:interpage-linking","constraint:print-friendly"],"if_content_focused":["constraint:prioritize-clarity"],"if_ux_focused":["constraint:virtualize-lists"]}
- Anti-patterns: No search + flat hierarchy + noisy page chrome
- Severity: MEDIUM
- Reasoning: reference content needs search, hierarchy, and low-friction cross-linking

## Key considerations

Full-text search bar. Table of contents sidebar. Edit history. Inter-page linking. Mobile responsive. Print-friendly.
