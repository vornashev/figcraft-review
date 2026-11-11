# Museum/Gallery

Category: Creative

Keywords: gallery, museum

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- 3D & Hyperrealism: `uipro-3d-and-hyperrealism` — [specification](../uipro-3d-and-hyperrealism/references/style.md)

## Palette

Focus: Art-appropriate neutrals + Exhibition accents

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
| secondary | #27272A |
| secondary-foreground | #FFFFFF |
| accent | #18181B |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #18181B |

Notes: Gallery black + white space [Accent adjusted from #F8FAFC]

## Layout

Landing page pattern: Storytelling-Driven + Feature-Rich
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: Visitor Analytics

## Reasoning

- Recommended pattern: Storytelling + Feature-Rich
- Color mood: Art-appropriate neutrals + Exhibition accents
- Typography mood: Elegant + Minimal typography
- Key effects: Virtual tour + Collection reveals
- Decision rules: {"must_have":["constraint:virtual-tour","constraint:exhibition-info"]}
- Anti-patterns: Cluttered layout + No online access
- Severity: HIGH

## Key considerations

Exhibitions. Collections. Tickets. Events. Virtual tours. Educational content. Art-focused design.
