# Video Streaming/OTT

Category: Entertainment

Keywords: ott, streaming, video

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

## Palette

Focus: Dark bg + Content poster colors + Brand accent

| Token | Color |
|---|---|
| background | #000000 |
| foreground | #F8FAFC |
| card | #0C0C0D |
| card-foreground | #F8FAFC |
| muted | #181818 |
| muted-foreground | #94A3B8 |
| border | #312E81 |
| primary | #0F0F23 |
| primary-foreground | #FFFFFF |
| secondary | #1E1B4B |
| secondary-foreground | #FFFFFF |
| accent | #E11D48 |
| accent-foreground | #FFFFFF |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #FFFFFF |

Notes: Cinema dark + play red

Primary is a surface tone here (1.11:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Hero-Centric Design + Feature-Rich
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: Media/Entertainment Dashboard

## Reasoning

- Recommended pattern: Hero-Centric + Feature-Rich
- Color mood: Dark bg + Poster colors + Brand accent
- Typography mood: Bold + Engaging typography
- Key effects: Video player animations + Content carousel (parallax)
- Decision rules: {"must_have":["constraint:continue-watching"],"if_personalized":["constraint:add-recommendations"]}
- Anti-patterns: Static layout + Slow video player
- Severity: HIGH

## Key considerations

Video player. Content discovery. Watchlist. Continue watching. Personalized recommendations. Thumbnail-heavy.
