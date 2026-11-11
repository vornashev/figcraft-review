# Quantum Computing Interface

Category: AI/Chatbot

Keywords: quantum, computing, physics, qubit, future, science

## Styles

Primary (combine them):
- HUD / Sci-Fi FUI: `uipro-hud-sci-fi-fui` — [specification](../uipro-hud-sci-fi-fui/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Spatial UI (VisionOS): `uipro-spatial-ui-visionos` — [specification](../uipro-spatial-ui-visionos/references/style.md)

## Palette

Focus: Quantum Blue #00FFFF + Deep Black + Interference patterns

| Token | Color |
|---|---|
| background | #050510 |
| foreground | #E0E0FF |
| card | #101823 |
| card-foreground | #E0E0FF |
| muted | #1D1D28 |
| muted-foreground | #94A3B8 |
| border | #333344 |
| primary | #00FFFF |
| primary-foreground | #0F172A |
| secondary | #7B61FF |
| secondary-foreground | #000000 |
| accent | #FF00FF |
| accent-foreground | #000000 |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #00FFFF |

Notes: Quantum cyan + interference purple

## Layout

Landing page pattern: Immersive/Interactive Experience
- Section Order: Full-screen interactive element > Guided product tour > Key benefits revealed > CTA after completion
- Primary CTA Placement: After interaction complete + Skip option for impatient users
- Color Strategy: Immersive experience colors. Dark background for focus. Highlight interactive elements.
- Recommended Effects: WebGL, 3D interactions, gamification elements, progress indicators, reward animations
- Conversion Optimization: Measure engagement for the specific audience and device mix. Performance trade-off. Provide skip option. Mobile fallback essential. Provide skip, keyboard, reduced-motion, and non-3D fallback paths. Pause animation when offscreen/hidden and preserve the completed final state when reduced motion is enabled.

Dashboard style: 3D Spatial Data + Real-Time Monitor

## Reasoning

- Recommended pattern: Immersive + Interactive
- Color mood: Quantum Blue (#00FFFF) + Deep Black
- Typography mood: Futuristic + Scientific typography
- Key effects: Probability visualizations + Qubit state animations
- Decision rules: {"must_have":["constraint:complexity-visualization","constraint:scientific-credibility"]}
- Anti-patterns: Generic tech design + No viz
- Severity: HIGH

## Key considerations

Visualize complexity. Qubit states. Probability clouds. High-tech trust.
