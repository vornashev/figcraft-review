# Luxury/Premium Brand

Category: E-commerce

Keywords: brand, elegant, exclusive, high-end, luxury, premium

## Styles

Primary (combine them):
- Liquid Glass: `uipro-liquid-glass` — [specification](../uipro-liquid-glass/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- 3D & Hyperrealism: `uipro-3d-and-hyperrealism` — [specification](../uipro-3d-and-hyperrealism/references/style.md)

## Palette

Focus: Black + Gold (#FFD700) + White + Minimal accent

| Token | Color |
|---|---|
| background | #FAFAF9 |
| foreground | #0C0A09 |
| card | #FFFFFF |
| card-foreground | #0C0A09 |
| muted | #E8ECF0 |
| muted-foreground | #475569 |
| border | #D6D3D1 |
| primary | #1C1917 |
| primary-foreground | #FFFFFF |
| secondary | #44403C |
| secondary-foreground | #FFFFFF |
| accent | #A16207 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #1C1917 |

Notes: Premium black + gold accent [Accent adjusted from #CA8A04]

## Layout

Landing page pattern: Storytelling-Driven + Feature-Rich
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: Sales Intelligence Dashboard

## Reasoning

- Recommended pattern: Storytelling + Feature-Rich
- Color mood: Black + Gold (#FFD700) + White
- Typography mood: Elegant + Refined typography
- Key effects: Slow parallax + Premium reveals (400-600ms)
- Decision rules: {"must_have":["constraint:high-quality-imagery","constraint:storytelling"]}
- Anti-patterns: Cheap visuals + Fast animations
- Severity: HIGH

## Key considerations

Elegance paramount. Premium imagery. Storytelling. High-quality visuals. Exclusive feel.
