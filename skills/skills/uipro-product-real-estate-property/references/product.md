# Real Estate/Property

Category: Real Estate

Keywords: buy, estate, housing, property, real, real-estate, rent

## Styles

Primary (combine them):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- 3D & Hyperrealism: `uipro-3d-and-hyperrealism` — [specification](../uipro-3d-and-hyperrealism/references/style.md)

## Palette

Focus: Trust Blue (#0077B6) + Gold accents + White

| Token | Color |
|---|---|
| background | #F0FDFA |
| foreground | #134E4A |
| card | #FFFFFF |
| card-foreground | #134E4A |
| muted | #E8F0F3 |
| muted-foreground | #475569 |
| border | #99F6E4 |
| primary | #0F766E |
| primary-foreground | #FFFFFF |
| secondary | #14B8A6 |
| secondary-foreground | #0F172A |
| accent | #0369A1 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0F766E |

Notes: Trust teal + professional blue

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
- Color mood: Trust Blue + Gold + White
- Typography mood: Professional + Confident
- Key effects: 3D property tour zoom + Map hover
- Decision rules: {"if_luxury":["constraint:add-3d-models"],"must_have":["constraint:map-integration"]}
- Anti-patterns: Poor photos + No virtual tours
- Severity: HIGH

## Key considerations

Property listings. Virtual tours. Map integration. Agent profiles. Mortgage calculator. High-quality imagery.
