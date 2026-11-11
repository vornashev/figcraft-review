# Productivity Tool

Category: SaaS

Keywords: collaboration, productivity, project, task, tool, workflow

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

## Palette

Focus: Clear hierarchy + functional colors

| Token | Color |
|---|---|
| background | #F0FDFA |
| foreground | #134E4A |
| card | #FFFFFF |
| card-foreground | #134E4A |
| muted | #E8F1F4 |
| muted-foreground | #475569 |
| border | #99F6E4 |
| primary | #0D9488 |
| primary-foreground | #000000 |
| secondary | #14B8A6 |
| secondary-foreground | #0F172A |
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0D9488 |

Notes: Teal focus + action orange [Accent adjusted from #F97316]

## Layout

Landing page pattern: Interactive Product Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: Drill-Down Analytics

## Reasoning

- Recommended pattern: Interactive Demo + Feature-Rich
- Color mood: Clear hierarchy + Functional colors
- Typography mood: Clean + Efficient typography
- Key effects: Quick actions (150ms) + Task animations
- Decision rules: {"must_have":["constraint:keyboard-shortcuts"],"if_collaboration":["constraint:add-real-time-cursors"]}
- Anti-patterns: Complex onboarding + Slow performance
- Severity: HIGH

## Key considerations

Ease of use. Speed & efficiency focus.
