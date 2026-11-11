# No-code / Low-code Builder

Category: SaaS

Keywords: no-code, low-code, builder, bubble, webflow, drag-drop, visual-builder, app-builder, workflow-builder, logic-blocks

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Bento Box Grid: `uipro-bento-box-grid` — [specification](../uipro-bento-box-grid/references/style.md)

Secondary (alternatives):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Brand primary + component palette colors + canvas neutral + connect blue

| Token | Color |
|---|---|
| background | #FAF5FF |
| foreground | #4C1D95 |
| card | #FFFFFF |
| card-foreground | #4C1D95 |
| muted | #ECEEF9 |
| muted-foreground | #475569 |
| border | #DDD6FE |
| primary | #7C3AED |
| primary-foreground | #FFFFFF |
| secondary | #A78BFA |
| secondary-foreground | #0F172A |
| accent | #EC4899 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Builder purple + component pink + canvas neutral

## Layout

Landing page pattern: Interactive Product Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: App Builder Workspace

## Reasoning

- Recommended pattern: Product Demo + Features
- Color mood: Brand primary + component palette colors + canvas neutral + connect blue
- Typography mood: Functional + UI-focused typography
- Key effects: Drag-drop canvas + live preview sync
- Decision rules: {"must_have":["constraint:drag-drop-canvas","constraint:component-sidebar","constraint:logic-flow-editor","constraint:live-preview","constraint:template-gallery"],"if_dashboard":["constraint:virtualize-lists"],"if_ux_focused":["constraint:add-progress-animation"]}
- Anti-patterns: No live preview + hidden logic + sluggish canvas
- Severity: HIGH
- Reasoning: builders need visual affordance density without sacrificing preview fidelity or performance

## Key considerations

Drag-drop canvas. Component library sidebar. Logic flow visual editor. Preview pane. Template gallery. Publish button. Version history.
