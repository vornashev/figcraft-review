# Creative Agency

Category: Creative

Keywords: branding, identity, portfolio, logo, visual, rebrand, creative-director, campaign, awards, award-winning, showreel

## Styles

Primary (combine them):
- Brutalism: `uipro-brutalism` — [specification](../uipro-brutalism/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Retro-Futurism: `uipro-retro-futurism` — [specification](../uipro-retro-futurism/references/style.md)
- Editorial Grid / Magazine: `uipro-editorial-grid-magazine` — [specification](../uipro-editorial-grid-magazine/references/style.md)

## Palette

Focus: Bold primaries + artistic freedom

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

Notes: Bold pink + cyan accent [Accent adjusted from #06B6D4]

## Layout

Landing page pattern: Storytelling-Driven
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: N/A - Portfolio focused

## Reasoning

- Recommended pattern: Storytelling-Driven
- Color mood: Bold primaries + Artistic freedom
- Typography mood: Bold + Expressive typography
- Key effects: CRT scanlines + Neon glow + Glitch effects
- Decision rules: {"must_have":["constraint:case-studies"],"if_boutique":["constraint:increase-artistic-freedom"]}
- Anti-patterns: Corporate minimalism + Hidden portfolio
- Severity: HIGH

## Key considerations

Differentiation key. Wow-factor necessary.
