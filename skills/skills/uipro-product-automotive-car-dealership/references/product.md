# Automotive/Car Dealership

Category: E-commerce

Keywords: automotive, car, dealership

## Styles

Primary (combine them):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- 3D & Hyperrealism: `uipro-3d-and-hyperrealism` — [specification](../uipro-3d-and-hyperrealism/references/style.md)

Secondary (alternatives):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Brand colors + Metallic accents + Dark/Light

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #E9EDF1 |
| muted-foreground | #475569 |
| border | #E2E8F0 |
| primary | #1E293B |
| primary-foreground | #FFFFFF |
| secondary | #334155 |
| secondary-foreground | #FFFFFF |
| accent | #DC2626 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #1E293B |

Notes: Premium dark + action red

## Layout

Landing page pattern: Hero-Centric Design + Feature-Rich
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: Sales Intelligence Dashboard

## Reasoning

- Recommended pattern: Hero-Centric + Feature-Rich
- Color mood: Brand colors + Metallic + Dark/Light
- Typography mood: Bold + Confident typography
- Key effects: 360 product view + Configurator animations
- Decision rules: {"must_have":["constraint:vehicle-comparison","constraint:financing-calculator"]}
- Anti-patterns: Static product pages + Poor UX
- Severity: HIGH

## Key considerations

Vehicle showcase. 360° views. Comparison tools. Financing calculator. Test drive booking. High-quality imagery.
