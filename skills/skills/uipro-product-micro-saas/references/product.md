# Micro SaaS

Category: SaaS

Keywords: indie, micro-saas, niche, solo, bootstrap, micro, side-project, solopreneur, small-team, indie-hacker, product-hunt

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

## Palette

Focus: Vibrant primary + white space

| Token | Color |
|---|---|
| background | #F5F3FF |
| foreground | #1E1B4B |
| card | #FFFFFF |
| card-foreground | #1E1B4B |
| muted | #EBEFF9 |
| muted-foreground | #475569 |
| border | #E0E7FF |
| primary | #6366F1 |
| primary-foreground | #000000 |
| secondary | #818CF8 |
| secondary-foreground | #0F172A |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #6366F1 |

Notes: Indigo primary + emerald CTA [Accent adjusted from #10B981]

## Layout

Landing page pattern: Minimal & Direct + Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: Executive Dashboard

## Reasoning

- Recommended pattern: Hero-Centric + Trust
- Color mood: Bold primaries + Accent contrast
- Typography mood: Modern + Energetic typography
- Key effects: Scroll-triggered animations + Parallax
- Decision rules: {"if_pre_launch":["pattern:Waitlist/Coming Soon"],"if_video_ready":["constraint:add-hero-video"]}
- Anti-patterns: Static design + No video + Poor mobile
- Severity: HIGH

## Key considerations

Keep simple, show product quickly. Speed is key.
