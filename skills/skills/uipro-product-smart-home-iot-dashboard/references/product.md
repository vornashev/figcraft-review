# Smart Home/IoT Dashboard

Category: SaaS

Keywords: admin, analytics, dashboard, data, home, iot, panel, smart

## Styles

Primary (combine them):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- AI-Native UI: `uipro-ai-native-ui` — [specification](../uipro-ai-native-ui/references/style.md)

## Palette

Focus: Dark + Status indicator colors

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #F8FAFC |
| card | #1B2336 |
| card-foreground | #F8FAFC |
| muted | #272F42 |
| muted-foreground | #94A3B8 |
| border | #475569 |
| primary | #1E293B |
| primary-foreground | #FFFFFF |
| secondary | #334155 |
| secondary-foreground | #FFFFFF |
| accent | #22C55E |
| accent-foreground | #0F172A |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #FFFFFF |

Notes: Dark tech + status green

Primary is a surface tone here (1.22:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Interactive Product Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: Real-Time Monitoring

## Reasoning

- Recommended pattern: Real-Time Monitoring
- Color mood: Dark + Status indicator colors
- Typography mood: Clear + Functional typography
- Key effects: Device status pulse + Quick action animations
- Decision rules: {"must_have":["constraint:real-time-controls","constraint:energy-monitoring"]}
- Anti-patterns: Slow updates + No automation
- Severity: HIGH

## Key considerations

Device status. Real-time controls. Energy monitoring. Automation rules. Quick actions.
