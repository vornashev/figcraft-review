# Resume / CV Builder

Category: SaaS

Keywords: resume, cv, builder, job-search, curriculum-vitae, portfolio-resume, cover-letter, career-builder, ats-friendly

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Professional navy + section accent + success green + clean white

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

Notes: Professional navy + section accent + success green

## Layout

Landing page pattern: Interactive Product Demo + CTA

Dashboard style: Template Selection Gallery

## Reasoning

- Recommended pattern: Product Demo + Features
- Color mood: Professional navy + section accent + success green + clean white
- Typography mood: Professional + Resume-friendly typography
- Key effects: Real-time preview + ATS score indicator
- Decision rules: {"must_have":["constraint:template-picker","constraint:section-editor","constraint:real-time-preview","constraint:ats-score","constraint:pdf-export"],"if_conversion_focused":["constraint:add-progress-animation"],"if_trust_needed":["constraint:prioritize-clarity"]}
- Anti-patterns: No live preview + weak ATS signals + decorative clutter
- Severity: HIGH
- Reasoning: resume tools need immediate feedback, export confidence, and minimal layout noise

## Key considerations

Template picker. Section-by-section editor. Real-time preview. ATS score indicator. PDF export. Cover letter generator. Import from LinkedIn.
