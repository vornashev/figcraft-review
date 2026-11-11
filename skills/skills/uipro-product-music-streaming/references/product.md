# Music Streaming

Category: Entertainment

Keywords: music, streaming

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

## Palette

Focus: Dark (#121212) + Vibrant accents + Album art colors

| Token | Color |
|---|---|
| background | #0F0F23 |
| foreground | #F8FAFC |
| card | #1B1B30 |
| card-foreground | #F8FAFC |
| muted | #27273B |
| muted-foreground | #94A3B8 |
| border | #312E81 |
| primary | #1E1B4B |
| primary-foreground | #FFFFFF |
| secondary | #4338CA |
| secondary-foreground | #FFFFFF |
| accent | #22C55E |
| accent-foreground | #0F172A |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #FFFFFF |

Notes: Dark audio + play green

Primary is a surface tone here (1.18:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Feature-Rich Showcase
- Section Order: Hero (value prop) > Feature grid/cards (4-6) > Use cases or benefits > Social proof or logos > CTA
- Primary CTA Placement: Hero (sticky) + After features + Bottom
- Color Strategy: Brand primary + card bg #FAFAFA. Feature icons accent. CTA contrasting.
- Recommended Effects: Feature card hover lift, scroll reveal, icon micro-interactions
- Conversion Optimization: Clear feature hierarchy. One key message per card. Strong CTA repetition.

Dashboard style: Media/Entertainment Dashboard

## Reasoning

- Recommended pattern: Feature-Rich Showcase
- Color mood: Dark (#121212) + Vibrant accents + Album art colors
- Typography mood: Modern + Bold typography
- Key effects: Waveform visualization + Playlist animations
- Decision rules: {"must_have":["constraint:audio-player-ux"],"if_discovery_focused":["constraint:add-playlist-recommendations"]}
- Anti-patterns: Cluttered layout + Poor audio player UX
- Severity: HIGH

## Key considerations

Audio player. Playlist management. Artist pages. Personalization. Social features. Waveform visualizations.
