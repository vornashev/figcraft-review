# AI/Chatbot Platform

Category: AI/Chatbot

Keywords: ai, artificial-intelligence, automation, chatbot, machine-learning, ml, platform

## Styles

Primary (combine them):
- AI-Native UI: `uipro-ai-native-ui` — [specification](../uipro-ai-native-ui/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Zero Interface: `uipro-zero-interface` — [specification](../uipro-zero-interface/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Neutral + AI Purple (#6366F1)

| Token | Color |
|---|---|
| background | #FAF5FF |
| foreground | #1E1B4B |
| card | #FFFFFF |
| card-foreground | #1E1B4B |
| muted | #ECEEF9 |
| muted-foreground | #475569 |
| border | #DDD6FE |
| primary | #7C3AED |
| primary-foreground | #FFFFFF |
| secondary | #A78BFA |
| secondary-foreground | #0F172A |
| accent | #0891B2 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: AI purple + cyan interactions [Accent adjusted from #06B6D4]

## Layout

Landing page pattern: Interactive Product Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: AI/ML Analytics Dashboard

## Reasoning

- Recommended pattern: Interactive Demo + Minimal
- Color mood: Neutral + AI Purple (#6366F1)
- Typography mood: Modern + Clear typography
- Key effects: Streaming text + Typing indicators + Fade-in
- Decision rules: {"must_have":["constraint:conversational-ui","constraint:context-awareness"]}
- Anti-patterns: Heavy chrome + Slow response feedback
- Severity: HIGH

## Key considerations

Conversational UI. Streaming text. Context awareness. Minimal chrome.
