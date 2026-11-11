# Sports Team/Club

Category: Fitness

Keywords: club, sports, team

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- 3D & Hyperrealism: `uipro-3d-and-hyperrealism` — [specification](../uipro-3d-and-hyperrealism/references/style.md)

## Palette

Focus: Team colors + Energetic accents

| Token | Color |
|---|---|
| background | #FEF2F2 |
| foreground | #7F1D1D |
| card | #FFFFFF |
| card-foreground | #7F1D1D |
| muted | #F0EDF1 |
| muted-foreground | #475569 |
| border | #FECACA |
| primary | #DC2626 |
| primary-foreground | #FFFFFF |
| secondary | #EF4444 |
| secondary-foreground | #000000 |
| accent | #DC2626 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #DC2626 |

Notes: Team red + championship gold [Accent adjusted from #FBBF24]

## Layout

Landing page pattern: Hero-Centric Design + Feature-Rich
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: Performance Analytics

## Reasoning

- Recommended pattern: Hero-Centric + Feature-Rich
- Color mood: Team colors + Energetic accents
- Typography mood: Bold + Impactful typography
- Key effects: Score animations + Schedule reveals
- Decision rules: {"must_have":["constraint:schedule","constraint:roster"]}
- Anti-patterns: Static content + Poor fan engagement
- Severity: HIGH

## Key considerations

Schedule. Roster. News. Tickets. Merchandise. Fan engagement. Action imagery.
