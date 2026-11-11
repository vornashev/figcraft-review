# Arcade & Retro Game

Category: Gaming

Keywords: arcade, retro, 8bit, action, shoot, runner, tap, reflex, endless, pixel, classic, score

## Styles

Primary (combine them):
- Pixel Art: `uipro-pixel-art` — [specification](../uipro-pixel-art/references/style.md)
- Retro-Futurism: `uipro-retro-futurism` — [specification](../uipro-retro-futurism/references/style.md)

Secondary (alternatives):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

## Palette

Focus: Neon on black + pixel palette + score gold + danger red

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #1F1829 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #DC2626 |
| primary-foreground | #FFFFFF |
| secondary | #2563EB |
| secondary-foreground | #FFFFFF |
| accent | #22C55E |
| accent-foreground | #0F172A |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #DC2626 |

Notes: Neon red+blue on dark + score green

## Layout

Landing page pattern: Feature-Rich Showcase + Hero-Centric
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: N/A - Score focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Hero-Centric
- Color mood: Neon on black + pixel palette + score gold + danger red
- Typography mood: Nostalgic + Monospace + Neon
- Key effects: Subtle hover (200ms) + Smooth transitions
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Inconsistent styling + Poor contrast ratios
- Severity: HIGH

## Key considerations

Instant play with no login. Game Center leaderboards. Haptic feedback on collision. Offline. Controller support.
