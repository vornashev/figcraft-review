# News/Media Platform

Category: Media & Publishing

Keywords: content, entertainment, media, news, platform, streaming, video

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Brand colors + High contrast + Category colors

| Token | Color |
|---|---|
| background | #FEF2F2 |
| foreground | #450A0A |
| card | #FFFFFF |
| card-foreground | #450A0A |
| muted | #F0EDF1 |
| muted-foreground | #475569 |
| border | #FECACA |
| primary | #DC2626 |
| primary-foreground | #FFFFFF |
| secondary | #EF4444 |
| secondary-foreground | #000000 |
| accent | #1E40AF |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #DC2626 |

Notes: Breaking red + link blue

## Layout

Landing page pattern: Hero-Centric Design + Feature-Rich
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: Media Analytics Dashboard

## Reasoning

- Recommended pattern: Hero-Centric + Feature-Rich
- Color mood: Brand colors + High contrast
- Typography mood: Clear + Readable typography
- Key effects: Breaking news badge + Article reveal animations
- Decision rules: {"must_have":["constraint:mobile-first-reading","constraint:category-navigation"]}
- Anti-patterns: Cluttered layout + Slow loading
- Severity: HIGH

## Key considerations

Article layout. Breaking news. Categories. Search. Subscription. Mobile reading. Fast loading.
