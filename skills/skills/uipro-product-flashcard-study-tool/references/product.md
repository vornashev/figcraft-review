# Flashcard & Study Tool

Category: Education

Keywords: flashcard, quiz, study, spaced-repetition, anki, learn, memory, exam

## Styles

Primary (combine them):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

Secondary (alternatives):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Playful primary + correct green + incorrect red + progress blue

| Token | Color |
|---|---|
| background | #FAF5FF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F7F3FD |
| muted-foreground | #475569 |
| border | #EFE7FC |
| primary | #7C3AED |
| primary-foreground | #FFFFFF |
| secondary | #8B5CF6 |
| secondary-foreground | #000000 |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Study purple + correct green

## Layout

Landing page pattern: Feature-Rich Showcase + Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: Learning Analytics

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Demo
- Color mood: Playful primary + correct green + incorrect red + progress blue
- Typography mood: Playful + Rounded + Friendly
- Key effects: Multi-layer shadows + Spring bounce + Soft press 200ms
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Inconsistent styling + Poor contrast ratios
- Severity: HIGH

## Key considerations

3D card flip animation. Spaced repetition algorithm. Deck browser. Session progress bar. Streak tracking. Timed quiz mode. Share/import decks. Rich text + image cards.
