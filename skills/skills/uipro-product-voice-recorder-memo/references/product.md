# Voice Recorder & Memo

Category: Productivity

Keywords: voice, recorder, memo, audio, transcription, dictate, recording, microphone, note, otter

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- AI-Native UI: `uipro-ai-native-ui` — [specification](../uipro-ai-native-ui/references/style.md)

Secondary (alternatives):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

## Palette

Focus: Clean white + recording red + waveform accent

| Token | Color |
|---|---|
| background | #FFFFFF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FCF1F1 |
| muted-foreground | #475569 |
| border | #FAE4E4 |
| primary | #DC2626 |
| primary-foreground | #FFFFFF |
| secondary | #EF4444 |
| secondary-foreground | #000000 |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #DC2626 |

Notes: Recording red + waveform blue

## Layout

Landing page pattern: Interactive Product Demo + Minimal
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: N/A - Recording focused

## Reasoning

- Recommended pattern: Interactive Product Demo + Minimal
- Color mood: Clean white + recording red + waveform accent
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle hover 200ms + Smooth transitions + Clean
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

Waveform display. Background recording. Auto-transcription (AI). Tag/organize. Cloud sync.
