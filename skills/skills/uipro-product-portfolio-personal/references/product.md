# Portfolio/Personal

Category: Creative

Keywords: creative, personal, portfolio, projects, showcase, work

## Styles

Primary (combine them):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Brutalism: `uipro-brutalism` — [specification](../uipro-brutalism/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

Conditional (see the decision rules):
- Brutalism: `uipro-brutalism` — [specification](../uipro-brutalism/references/style.md)

## Palette

Focus: Brand primary + artistic interpretation

| Token | Color |
|---|---|
| background | #FAFAFA |
| foreground | #09090B |
| card | #FFFFFF |
| card-foreground | #09090B |
| muted | #E8ECF0 |
| muted-foreground | #475569 |
| border | #E4E4E7 |
| primary | #18181B |
| primary-foreground | #FFFFFF |
| secondary | #3F3F46 |
| secondary-foreground | #FFFFFF |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #18181B |

Notes: Monochrome + blue accent

## Layout

Landing page pattern: Storytelling-Driven
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: N/A - Personal branding

## Reasoning

- Recommended pattern: Storytelling-Driven
- Color mood: Brand primary + Artistic
- Typography mood: Expressive + Variable typography
- Key effects: Parallax (3-5 layers) + Scroll-triggered reveals
- Decision rules: {"if_creative_field":["style:brutalism"],"if_minimal_portfolio":["constraint:reduce-motion"]}
- Anti-patterns: Corporate templates + Generic layouts
- Severity: MEDIUM

## Key considerations

Showcase work. Personality shine through.
