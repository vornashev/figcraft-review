# Educational App

Category: Education

Keywords: app, course, education, educational, learning, school, training

## Styles

Primary (combine them):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

Secondary (alternatives):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Playful colors + clear hierarchy

| Token | Color |
|---|---|
| background | #EEF2FF |
| foreground | #1E1B4B |
| card | #FFFFFF |
| card-foreground | #1E1B4B |
| muted | #EBEEF8 |
| muted-foreground | #475569 |
| border | #C7D2FE |
| primary | #4F46E5 |
| primary-foreground | #FFFFFF |
| secondary | #818CF8 |
| secondary-foreground | #0F172A |
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #4F46E5 |

Notes: Playful indigo + energetic orange [Accent adjusted from #F97316]

## Layout

Landing page pattern: Storytelling-Driven
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: User Behavior Analytics

## Reasoning

- Recommended pattern: Feature-Rich Showcase
- Color mood: Playful colors + Clear hierarchy
- Typography mood: Friendly + Engaging typography
- Key effects: Soft press (200ms) + Fluffy elements
- Decision rules: {"if_gamification":["constraint:add-progress-animation"],"if_children":["constraint:increase-playfulness"]}
- Anti-patterns: Dark modes + Complex jargon
- Severity: MEDIUM

## Key considerations

Engagement & ease of use. Age-appropriate design.
