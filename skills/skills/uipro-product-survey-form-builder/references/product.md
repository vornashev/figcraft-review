# Survey / Form Builder

Category: SaaS

Keywords: survey, form-builder, questionnaire, typeform, survey-monkey, poll, feedback-form, multi-step-form, nps-survey, logic-jump

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

Secondary (alternatives):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Clean white + question accent + progress green + submit blue

| Token | Color |
|---|---|
| background | #F0FDFA |
| foreground | #134E4A |
| card | #FFFFFF |
| card-foreground | #134E4A |
| muted | #E8F1F4 |
| muted-foreground | #475569 |
| border | #5EEAD4 |
| primary | #0D9488 |
| primary-foreground | #000000 |
| secondary | #2DD4BF |
| secondary-foreground | #0F172A |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0D9488 |

Notes: Question teal + progress green + submit blue

## Layout

Landing page pattern: Interactive Product Demo
- Section Order: Hero > Product video/mockup (center) > Feature breakdown per section > Comparison (optional) > CTA
- Primary CTA Placement: Video center + CTA right/bottom
- Color Strategy: Video surround: Brand color overlay. Features: Icon color #0080FF. Text: Dark #222
- Recommended Effects: Video play button pulse, feature scroll reveals, demo interaction highlights
- Conversion Optimization: Use an interactive demo only when it explains value better than static media. Provide captions, transcript, visible play/pause controls, and a non-video fallback; do not autoplay under reduced motion. Pause media when offscreen or hidden and keep the final product state available as static content.

Dashboard style: Response Analytics Dashboard

## Reasoning

- Recommended pattern: Product Demo + Features
- Color mood: Clean white + question accent + progress green + submit blue
- Typography mood: Clear + Form-first typography
- Key effects: Conditional-logic flow + progress animation
- Decision rules: {"must_have":["constraint:drag-drop-builder","constraint:question-library","constraint:conditional-logic","constraint:theme-picker","constraint:response-dashboard"],"if_ux_focused":["constraint:add-progress-animation"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Static forms + hidden conditional logic + weak progress cues
- Severity: HIGH
- Reasoning: form builders need visible logic, easy composition, and response clarity

## Key considerations

Drag-drop form builder. Question type library. Conditional logic visualizer. Theme picker. Response dashboard with charts. Export CSV. Share link/QR/embed.
