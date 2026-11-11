# Music Creation & Beat Maker

Category: Entertainment

Keywords: music, beat, daw, garageband, create, loop, sample, instrument, track, compose, record, midi

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Cyberpunk UI: `uipro-cyberpunk-ui` — [specification](../uipro-cyberpunk-ui/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Dark studio background + track colors rainbow + waveform accent + BPM pulse

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #171939 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #7C3AED |
| primary-foreground | #FFFFFF |
| secondary | #6366F1 |
| secondary-foreground | #000000 |
| accent | #22C55E |
| accent-foreground | #0F172A |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Studio purple + waveform green on dark

## Layout

Landing page pattern: Interactive Product Demo + Storytelling
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: N/A - DAW focused

## Reasoning

- Recommended pattern: Interactive Product Demo + Storytelling
- Color mood: Dark studio background + track colors rainbow + waveform accent + BPM pulse
- Typography mood: High contrast + Light on dark
- Key effects: Subtle glow + Neon accents + High contrast
- Decision rules: {"if_light_mode_needed":["constraint:provide-theme-toggle"]}
- Anti-patterns: Pure white backgrounds
- Severity: HIGH

## Key considerations

Touch piano and drum pad. Loop browser. MIDI support. Export MP3/WAV. Low-latency audio engine.
