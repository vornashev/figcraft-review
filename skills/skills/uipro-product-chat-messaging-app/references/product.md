# Chat & Messaging App

Category: Social & Community

Keywords: chat, message, messenger, im, realtime, conversation, inbox, dm, whatsapp, telegram

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Brand primary + bubble contrast (sender/receiver) + typing grey

| Token | Color |
|---|---|
| background | #FFFFFF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F1F5FD |
| muted-foreground | #475569 |
| border | #E4ECFC |
| primary | #2563EB |
| primary-foreground | #FFFFFF |
| secondary | #6366F1 |
| secondary-foreground | #000000 |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Messenger blue + online green

## Layout

Landing page pattern: Feature-Rich Showcase + Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: User Behavior Analytics

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Demo
- Color mood: Brand primary + bubble contrast (sender/receiver) + typing grey
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle hover 200ms + Smooth transitions + Clean
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

Bubble UI (left/right alignment). Typing indicators. Read receipts (✓✓). Image/file preview. Emoji reactions. Group avatars. Online status dots. Swipe-to-reply.
