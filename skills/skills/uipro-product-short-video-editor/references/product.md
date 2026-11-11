# Short Video Editor

Category: Entertainment

Keywords: video, edit, capcut, inshot, clip, reel, tiktok, trim, effects, transitions, music, timeline

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Dark background + timeline track accent colors + effect preview vivid

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #201A32 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #EC4899 |
| primary-foreground | #000000 |
| secondary | #DB2777 |
| secondary-foreground | #FFFFFF |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #EC4899 |

Notes: Video pink on dark + timeline blue

## Layout

Landing page pattern: Feature-Rich Showcase + Hero-Centric
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: N/A - Timeline editor focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Hero-Centric
- Color mood: Dark background + timeline track accent colors + effect preview vivid
- Typography mood: High contrast + Light on dark
- Key effects: Subtle glow + Neon accents + High contrast
- Decision rules: {"if_light_mode_needed":["constraint:provide-theme-toggle"]}
- Anti-patterns: Pure white backgrounds
- Severity: HIGH

## Key considerations

Multi-track timeline. Licensed music library. Text overlays. Auto-captions. Export 9:16 / 16:9 / 1:1.
