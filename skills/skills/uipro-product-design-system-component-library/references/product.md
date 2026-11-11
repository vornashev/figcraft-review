# Design System/Component Library

Category: Developer Tools

Keywords: component, design, library, system

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

Secondary (alternatives):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Zero Interface: `uipro-zero-interface` — [specification](../uipro-zero-interface/references/style.md)

## Palette

Focus: Clear hierarchy + code-like structure

| Token | Color |
|---|---|
| background | #EEF2FF |
| foreground | #312E81 |
| card | #FFFFFF |
| card-foreground | #312E81 |
| muted | #EBEEF8 |
| muted-foreground | #475569 |
| border | #C7D2FE |
| primary | #4F46E5 |
| primary-foreground | #FFFFFF |
| secondary | #6366F1 |
| secondary-foreground | #000000 |
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #4F46E5 |

Notes: Indigo brand + doc hierarchy [Accent adjusted from #F97316]

## Layout

Landing page pattern: Feature-Rich Showcase
- Section Order: Hero (value prop) > Feature grid/cards (4-6) > Use cases or benefits > Social proof or logos > CTA
- Primary CTA Placement: Hero (sticky) + After features + Bottom
- Color Strategy: Brand primary + card bg #FAFAFA. Feature icons accent. CTA contrasting.
- Recommended Effects: Feature card hover lift, scroll reveal, icon micro-interactions
- Conversion Optimization: Clear feature hierarchy. One key message per card. Strong CTA repetition.

Dashboard style: N/A - Dev focused

## Reasoning

- Recommended pattern: Feature-Rich + Documentation
- Color mood: Clear hierarchy + Code-like structure
- Typography mood: Monospace + Clear typography
- Key effects: Code copy animations + Component previews
- Decision rules: {"must_have":["constraint:search","constraint:code-examples"]}
- Anti-patterns: Poor documentation + No live preview
- Severity: HIGH

## Key considerations

Consistency. Developer-first approach.
