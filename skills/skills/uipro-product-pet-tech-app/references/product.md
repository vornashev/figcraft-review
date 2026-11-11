# Pet Tech App

Category: Pet Services

Keywords: app, pet, tech

## Styles

Primary (combine them):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Playful + Warm colors

| Token | Color |
|---|---|
| background | #FFF7ED |
| foreground | #9A3412 |
| card | #FFFFFF |
| card-foreground | #9A3412 |
| muted | #F1F0F0 |
| muted-foreground | #475569 |
| border | #FED7AA |
| primary | #F97316 |
| primary-foreground | #0F172A |
| secondary | #FB923C |
| secondary-foreground | #0F172A |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #000000 |

Notes: Playful orange + trust blue

## Layout

Landing page pattern: Storytelling-Driven
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: User Behavior Analytics

## Reasoning

- Recommended pattern: Storytelling + Feature-Rich
- Color mood: Playful + Warm colors
- Typography mood: Friendly + Playful typography
- Key effects: Pet profile animations + Health tracking charts
- Decision rules: {"must_have":["constraint:pet-profiles"],"if_health":["constraint:add-vet-integration"]}
- Anti-patterns: Generic design + No personality
- Severity: MEDIUM

## Key considerations

Pet profiles. Health tracking. Playful UI. Photo galleries. Vet integration.
