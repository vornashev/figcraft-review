# Notes & Writing App

Category: Productivity

Keywords: notes, memo, writing, editor, notebook, markdown, journal, notion, obsidian

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

## Palette

Focus: Clean white/cream + minimal accent + editor syntax colors

| Token | Color |
|---|---|
| background | #FFFBEB |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F6F6F6 |
| muted-foreground | #475569 |
| border | #EEEDED |
| primary | #78716C |
| primary-foreground | #FFFFFF |
| secondary | #A8A29E |
| secondary-foreground | #000000 |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #78716C |

Notes: Warm ink + amber accent on cream

## Layout

Landing page pattern: Minimal & Direct
- Section Order: Hero headline > Short description > Benefit bullets (3 max) > CTA > Footer
- Primary CTA Placement: Center, large CTA button
- Color Strategy: Minimalist: Brand + white #FFFFFF + accent. Verify CTA label text against its button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Minimal hover effects. Smooth scroll. CTA scale on hover (subtle)
- Conversion Optimization: Single CTA focus. Large typography. Lots of whitespace. No nav clutter. Mobile-first.

Dashboard style: N/A - Editor focused

## Reasoning

- Recommended pattern: Minimal & Direct
- Color mood: Clean white/cream + minimal accent + editor syntax colors
- Typography mood: Professional + Clean hierarchy
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration + Complex shadows + 3D effects
- Severity: HIGH

## Key considerations

WYSIWYG or Markdown toggle. Folder/tag organization. Full-text search. Cloud sync. Typography-first. Distraction-free zen mode. Slash-command palette.
