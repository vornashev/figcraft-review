# Digital Signage / Kiosk

Category: SaaS

Keywords: digital-signage, kiosk, interactive-display, touchscreen, wayfinding, lobby-display, menu-board, point-of-sale-display

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Secondary (alternatives):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

## Palette

Focus: High contrast + brand accent + touch target emphasis (56px min)

| Token | Color |
|---|---|
| background | #020617 |
| foreground | #F8FAFC |
| card | #0E1223 |
| card-foreground | #F8FAFC |
| muted | #1A1E2F |
| muted-foreground | #94A3B8 |
| border | #334155 |
| primary | #0F172A |
| primary-foreground | #FFFFFF |
| secondary | #1E293B |
| secondary-foreground | #FFFFFF |
| accent | #EF4444 |
| accent-foreground | #000000 |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #FFFFFF |

Notes: High contrast dark + brand accent + large touch targets

Primary is a surface tone here (1.13:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Full-Screen Immersive

Dashboard style: N/A - Display focused

## Reasoning

- Recommended pattern: Immersive/Interactive Experience
- Color mood: High contrast + brand accent + touch target emphasis
- Typography mood: Large + Immediate typography
- Key effects: Auto-rotate transitions + large touch feedback
- Decision rules: {"must_have":["constraint:single-purpose-layout","constraint:touch-targets","constraint:auto-rotate-content","constraint:offline-fallback","constraint:brightness-aware-palette"],"if_mobile":["constraint:optimize-touch-targets"],"if_low_performance":["constraint:reduce-motion"]}
- Anti-patterns: Tiny tap targets + scroll-heavy layout + flashy motion
- Severity: MEDIUM
- Reasoning: kiosk UI must survive bad lighting, low attention, and partial offline operation

## Key considerations

Full-screen single-purpose layout. Touch targets ≥56px. Auto-rotate content. Offline fallback. Brightness-aware color palette. No scroll.
