# Habit Tracker

Category: Productivity

Keywords: habit, streak, routine, daily, tracker, goals, consistency, discipline

## Styles

Primary (combine them):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Streak warm (amber/orange) + progress green + motivational accents

| Token | Color |
|---|---|
| background | #FFFBEB |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FCF6F0 |
| muted-foreground | #475569 |
| border | #FAEEE1 |
| primary | #D97706 |
| primary-foreground | #000000 |
| secondary | #F59E0B |
| secondary-foreground | #0F172A |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #D97706 |

Notes: Streak amber + habit green

## Layout

Landing page pattern: Social Proof-Focused + Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: User Behavior Analytics

## Reasoning

- Recommended pattern: Social Proof-Focused + Demo
- Color mood: Streak warm (amber/orange) + progress green + motivational accents
- Typography mood: Playful + Rounded + Friendly
- Key effects: Multi-layer shadows + Spring bounce + Soft press 200ms
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Muted colors + Low energy
- Severity: HIGH

## Key considerations

Streak calendar heatmap. Daily check-in interaction. Gamification (badges/levels/fire). Reminder push. Progress ring charts. Weekly/monthly stats. Motivational micro-copy.
