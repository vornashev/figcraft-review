# Marketing Agency

Category: Creative

Keywords: campaign, ads, growth, roi, seo, sem, ppc, social-media, conversion-funnel, ab-test, attribution, performance-marketing

## Styles

Primary (combine them):
- Brutalism: `uipro-brutalism` — [specification](../uipro-brutalism/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

## Palette

Focus: Bold brand colors + Creative freedom

| Token | Color |
|---|---|
| background | #FDF2F8 |
| foreground | #831843 |
| card | #FFFFFF |
| card-foreground | #831843 |
| muted | #F1EEF5 |
| muted-foreground | #475569 |
| border | #FBCFE8 |
| primary | #EC4899 |
| primary-foreground | #000000 |
| secondary | #F472B6 |
| secondary-foreground | #0F172A |
| accent | #0891B2 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #EC4899 |

Notes: Bold pink + creative cyan [Accent adjusted from #06B6D4]

## Layout

Landing page pattern: Storytelling-Driven + Feature-Rich
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: Campaign Analytics

## Reasoning

- Recommended pattern: Storytelling + Feature-Rich
- Color mood: Bold brand colors + Creative freedom
- Typography mood: Bold + Expressive typography
- Key effects: Portfolio reveals + Results animations
- Decision rules: {"must_have":["constraint:portfolio","constraint:results-metrics"]}
- Anti-patterns: Boring design + Hidden work
- Severity: HIGH

## Key considerations

Portfolio. Case studies. Services. Team. Creative showcase. Results-focused. Bold aesthetic.
