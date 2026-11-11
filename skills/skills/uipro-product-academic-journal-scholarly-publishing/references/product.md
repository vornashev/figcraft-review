# Academic Journal / Scholarly Publishing

Category: Education

Keywords: academic, journal, paper, research, peer-review, open-access, scholarly, publication, citation, manuscript, issn, doi

## Styles

Primary (combine them):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Editorial Grid / Magazine: `uipro-editorial-grid-magazine` — [specification](../uipro-editorial-grid-magazine/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Trust navy + White + Citation blue + Serif accents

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
| secondary | #334155 |
| secondary-foreground | #FFFFFF |
| accent | #B45309 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #1E3A5F |

Notes: Scholarly navy + citation gold + serif accent

## Layout

Landing page pattern: Content-Index + Search

Dashboard style: N/A - Publication focused

## Reasoning

- Recommended pattern: Newsletter / Content First
- Color mood: Trust navy + White + Citation blue + Serif accents
- Typography mood: Serif body + Formal hierarchy
- Key effects: Search highlight + Smooth scrolling
- Decision rules: {"must_have":["constraint:abstract-doi-prominence","constraint:citation-links","constraint:search-first","constraint:wcag-aaa","constraint:issue-browse"],"if_content_focused":["constraint:prioritize-clarity"],"if_trust_needed":["constraint:reduce-motion"]}
- Anti-patterns: Low contrast + Visual clutter + motion-heavy chrome
- Severity: MEDIUM
- Reasoning: academic credibility needs searchable citation-first navigation and restrained motion

## Key considerations

Prioritize readability (serif body text). Clear article hierarchy. Abstract/DOI prominence. WCAG AAA. Minimal visual noise. Trust signals: ISSN, indexing badges.
