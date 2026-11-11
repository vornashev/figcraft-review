# Diary & Journal App

Category: Productivity

Keywords: diary, journal, personal, daily, reflection, mood, gratitude, writing

## Styles

Primary (combine them):
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)
- Sketch Hand-Drawn (Mobile): `uipro-sketch-hand-drawn-mobile` — [specification](../uipro-sketch-hand-drawn-mobile/references/style.md)

## Palette

Focus: Warm paper tones (cream/linen) + muted ink + mood-coded accents

| Token | Color |
|---|---|
| background | #FFFBEB |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F8F3F0 |
| muted-foreground | #475569 |
| border | #F1E8E2 |
| primary | #92400E |
| primary-foreground | #FFFFFF |
| secondary | #A16207 |
| secondary-foreground | #FFFFFF |
| accent | #6366F1 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #92400E |

Notes: Warm journal brown + ink violet

## Layout

Landing page pattern: Storytelling-Driven
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: N/A - Personal focused

## Reasoning

- Recommended pattern: Storytelling-Driven
- Color mood: Warm paper tones (cream/linen) + muted ink + mood-coded accents
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle hover 200ms + Smooth transitions + Clean
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

Calendar month-view entry. Mood tag selector (emoji/color). Photo/voice attachment. Writing prompts. Privacy lock (FaceID/PIN). Search across entries. Export to PDF.
