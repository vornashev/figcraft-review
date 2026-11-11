# Podcast Platform

Category: Entertainment

Keywords: platform, podcast

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

## Palette

Focus: Dark + Audio waveform accents

| Token | Color |
|---|---|
| background | #0F0F23 |
| foreground | #F8FAFC |
| card | #1B1B30 |
| card-foreground | #F8FAFC |
| muted | #27273B |
| muted-foreground | #94A3B8 |
| border | #4338CA |
| primary | #1E1B4B |
| primary-foreground | #FFFFFF |
| secondary | #312E81 |
| secondary-foreground | #FFFFFF |
| accent | #F97316 |
| accent-foreground | #0F172A |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #FFFFFF |

Notes: Dark audio + warm accent

Primary is a surface tone here (1.18:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Storytelling-Driven
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: Media/Entertainment Dashboard

## Reasoning

- Recommended pattern: Storytelling + Feature-Rich
- Color mood: Dark + Audio waveform accents
- Typography mood: Modern + Clear typography
- Key effects: Waveform visualizations + Episode transitions
- Decision rules: {"must_have":["constraint:audio-player-ux","constraint:episode-discovery"]}
- Anti-patterns: Poor audio player + Cluttered layout
- Severity: HIGH

## Key considerations

Audio player UX. Episode discovery. Creator tools. Analytics for podcasters.
