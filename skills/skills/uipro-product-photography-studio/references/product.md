# Photography Studio

Category: Creative

Keywords: photography, studio

## Styles

Primary (combine them):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Black + White + Minimal accent

| Token | Color |
|---|---|
| background | #000000 |
| foreground | #FAFAFA |
| card | #0C0C0C |
| card-foreground | #FAFAFA |
| muted | #181818 |
| muted-foreground | #94A3B8 |
| border | #3F3F46 |
| primary | #18181B |
| primary-foreground | #FFFFFF |
| secondary | #27272A |
| secondary-foreground | #FFFFFF |
| accent | #F8FAFC |
| accent-foreground | #0F172A |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #FFFFFF |

Notes: Pure black + white contrast

Primary is a surface tone here (1.19:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Storytelling-Driven + Hero-Centric
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: N/A - Portfolio focused

## Reasoning

- Recommended pattern: Storytelling-Driven + Hero-Centric
- Color mood: Black + White + Minimal accent
- Typography mood: Elegant + Minimal typography
- Key effects: Full-bleed gallery + Before/after reveal
- Decision rules: {"must_have":["constraint:portfolio-showcase"],"if_booking":["constraint:add-calendar-system"]}
- Anti-patterns: Heavy text + Poor image showcase
- Severity: HIGH

## Key considerations

Portfolio gallery. Before/after. Service packages. Booking system. Client galleries. Full-bleed imagery.
