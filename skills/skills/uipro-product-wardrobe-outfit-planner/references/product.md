# Wardrobe & Outfit Planner

Category: Lifestyle

Keywords: wardrobe, outfit, fashion, clothes, closet, style, wear, plan, capsule, ootd, lookbook

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

## Palette

Focus: Clean fashion neutral + full clothes color palette + accent

| Token | Color |
|---|---|
| background | #FDF2F8 |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FBF1F5 |
| muted-foreground | #475569 |
| border | #F7E3EB |
| primary | #BE185D |
| primary-foreground | #FFFFFF |
| secondary | #EC4899 |
| secondary-foreground | #000000 |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #BE185D |

Notes: Fashion rose + gold accent

## Layout

Landing page pattern: Storytelling-Driven + Feature-Rich
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: N/A - Wardrobe focused

## Reasoning

- Recommended pattern: Storytelling-Driven + Feature-Rich
- Color mood: Clean fashion neutral + full clothes color palette + accent
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle hover 200ms + Smooth transitions + Clean
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

Photo catalog of clothes. AI outfit suggestions. Calendar integration. Capsule wardrobe. Season filtering.
