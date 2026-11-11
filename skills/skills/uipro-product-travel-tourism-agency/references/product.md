# Travel/Tourism Agency

Category: Travel

Keywords: travel, tourism, vacation, flight, hotel, destination, adventure, cruise, safari, backpacking, guided-tour, holiday-package

## Styles

Primary (combine them):
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

Conditional (see the decision rules):
- Parallax Storytelling: `uipro-parallax-storytelling` — [specification](../uipro-parallax-storytelling/references/style.md)

## Palette

Focus: Vibrant destination colors + Sky Blue + Warm accents

| Token | Color |
|---|---|
| background | #F0F9FF |
| foreground | #0C4A6E |
| card | #FFFFFF |
| card-foreground | #0C4A6E |
| muted | #E8F2F8 |
| muted-foreground | #475569 |
| border | #BAE6FD |
| primary | #0EA5E9 |
| primary-foreground | #0F172A |
| secondary | #38BDF8 |
| secondary-foreground | #0F172A |
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #000000 |

Notes: Sky blue + adventure orange [Accent adjusted from #F97316]

## Layout

Landing page pattern: Storytelling-Driven + Hero-Centric
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: Booking Analytics

## Reasoning

- Recommended pattern: Storytelling-Driven + Hero
- Color mood: Vibrant destination + Sky Blue
- Typography mood: Inspirational + Engaging
- Key effects: Destination parallax + Itinerary animations
- Decision rules: {"if_experience_focused":["style:parallax-storytelling"],"must_have":["constraint:mobile-booking"]}
- Anti-patterns: Generic photos + Complex booking
- Severity: HIGH

## Key considerations

Destination showcase. Booking system. Itinerary builder. Reviews. Inspiration galleries. Mobile-first.
