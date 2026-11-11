# Home Decoration & Interior Design

Category: Real Estate

Keywords: home, interior, decor, design, furniture, room, renovation, ar, plan, inspire, 3d, houzz

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- 3D Product Preview: `uipro-3d-product-preview` — [specification](../uipro-3d-product-preview/references/style.md)

Secondary (alternatives):
- Organic Biophilic: `uipro-organic-biophilic` — [specification](../uipro-organic-biophilic/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

## Palette

Focus: Neutral interior palette + material texture accent + AR blue

| Token | Color |
|---|---|
| background | #FAF5F2 |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F6F6F6 |
| muted-foreground | #475569 |
| border | #EEEDED |
| primary | #78716C |
| primary-foreground | #FFFFFF |
| secondary | #A8A29E |
| secondary-foreground | #000000 |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #78716C |

Notes: Interior warm grey + gold accent

## Layout

Landing page pattern: Storytelling-Driven + Feature-Rich
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: N/A - Project focused

## Reasoning

- Recommended pattern: Storytelling-Driven + Feature-Rich
- Color mood: Neutral interior palette + material texture accent + AR blue
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle hover 200ms + Smooth transitions + Clean
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

AR room visualization. Style quiz. Product catalog with purchase links. 3D room planner. Mood board. Before/after.
