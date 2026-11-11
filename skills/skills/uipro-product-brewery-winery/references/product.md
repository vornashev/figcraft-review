# Brewery/Winery

Category: Food & Restaurant

Keywords: brewery, winery

## Styles

Primary (combine them):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Vintage Analog / Retro Film: `uipro-vintage-analog-retro-film` — [specification](../uipro-vintage-analog-retro-film/references/style.md)

Secondary (alternatives):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Organic Biophilic: `uipro-organic-biophilic` — [specification](../uipro-organic-biophilic/references/style.md)

## Palette

Focus: Deep amber/burgundy + Gold + Craft aesthetic

| Token | Color |
|---|---|
| background | #FEF2F2 |
| foreground | #450A0A |
| card | #FFFFFF |
| card-foreground | #450A0A |
| muted | #ECEDF0 |
| muted-foreground | #475569 |
| border | #FECACA |
| primary | #7C2D12 |
| primary-foreground | #FFFFFF |
| secondary | #B91C1C |
| secondary-foreground | #FFFFFF |
| accent | #A16207 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C2D12 |

Notes: Deep burgundy + craft gold [Accent adjusted from #CA8A04]

## Layout

Landing page pattern: Storytelling-Driven + Hero-Centric
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: N/A - E-commerce focused

## Reasoning

- Recommended pattern: Storytelling + Hero-Centric
- Color mood: Deep amber/burgundy + Gold + Craft
- Typography mood: Artisanal + Heritage typography
- Key effects: Tasting note reveals + Heritage timeline
- Decision rules: {"must_have":["constraint:product-showcase","constraint:story-heritage"]}
- Anti-patterns: Generic product pages + No story
- Severity: HIGH

## Key considerations

Product showcase. Story/heritage. Tasting notes. Events. Club membership. Artisanal imagery.
