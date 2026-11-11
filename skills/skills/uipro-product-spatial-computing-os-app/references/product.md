# Spatial Computing OS / App

Category: AI/Chatbot

Keywords: spatial, vr, ar, vision, os, immersive, mixed-reality

## Styles

Primary (combine them):
- Spatial UI (VisionOS): `uipro-spatial-ui-visionos` — [specification](../uipro-spatial-ui-visionos/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- 3D & Hyperrealism: `uipro-3d-and-hyperrealism` — [specification](../uipro-3d-and-hyperrealism/references/style.md)

## Palette

Focus: Frosted Glass + System Colors + Depth

| Token | Color |
|---|---|
| background | #888888 |
| foreground | #000000 |
| card | #999999 |
| card-foreground | #000000 |
| muted | #E5E7EB |
| muted-foreground | #5F6673 |
| border | #CCCCCC |
| primary | #FFFFFF |
| primary-foreground | #0F172A |
| secondary | #E5E5E5 |
| secondary-foreground | #0F172A |
| accent | #FFFFFF |
| accent-foreground | #0F172A |
| destructive | #FF3B30 |
| destructive-foreground | #000000 |
| ring | #000000 |

Notes: Glass white + system blue [Accent adjusted from #007AFF]

## Layout

Landing page pattern: Immersive/Interactive Experience
- Section Order: Full-screen interactive element > Guided product tour > Key benefits revealed > CTA after completion
- Primary CTA Placement: After interaction complete + Skip option for impatient users
- Color Strategy: Immersive experience colors. Dark background for focus. Highlight interactive elements.
- Recommended Effects: WebGL, 3D interactions, gamification elements, progress indicators, reward animations
- Conversion Optimization: Measure engagement for the specific audience and device mix. Performance trade-off. Provide skip option. Mobile fallback essential. Provide skip, keyboard, reduced-motion, and non-3D fallback paths. Pause animation when offscreen/hidden and preserve the completed final state when reduced motion is enabled.

Dashboard style: Spatial Dashboard

## Reasoning

- Recommended pattern: Immersive + Interactive
- Color mood: Frosted Glass + System Colors + Depth
- Typography mood: Spatial + Readable typography
- Key effects: Depth hierarchy + Gaze interactions
- Decision rules: {"must_have":["constraint:depth-hierarchy","constraint:environment-awareness"]}
- Anti-patterns: 2D design + No spatial depth
- Severity: HIGH

## Key considerations

Gaze/Pinch interaction. Depth hierarchy. Environment awareness.
