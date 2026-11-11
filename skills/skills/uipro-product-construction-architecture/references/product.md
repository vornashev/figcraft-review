# Construction/Architecture

Category: Real Estate

Keywords: architecture, construction

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- 3D & Hyperrealism: `uipro-3d-and-hyperrealism` — [specification](../uipro-3d-and-hyperrealism/references/style.md)

Secondary (alternatives):
- Brutalism: `uipro-brutalism` — [specification](../uipro-brutalism/references/style.md)
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)

## Palette

Focus: Grey (#4A4A4A) + Orange (safety) + Blueprint Blue

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #334155 |
| card | #FFFFFF |
| card-foreground | #334155 |
| muted | #EBF0F5 |
| muted-foreground | #475569 |
| border | #E2E8F0 |
| primary | #64748B |
| primary-foreground | #FFFFFF |
| secondary | #94A3B8 |
| secondary-foreground | #0F172A |
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #64748B |

Notes: Industrial grey + safety orange [Accent adjusted from #F97316]

## Layout

Landing page pattern: Hero-Centric Design + Feature-Rich
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: Project Management Dashboard

## Reasoning

- Recommended pattern: Hero-Centric + Feature-Rich
- Color mood: Grey (#4A4A4A) + Orange (safety) + Blueprint Blue
- Typography mood: Professional + Bold typography
- Key effects: 3D model viewer + Timeline animations
- Decision rules: {"must_have":["constraint:project-portfolio"],"if_team_collaboration":["constraint:add-real-time-updates"]}
- Anti-patterns: 2D-only layouts + Poor image quality + AI purple/pink gradients
- Severity: HIGH

## Key considerations

Project portfolio. 3D renders. Timeline. Material specs. Team collaboration. Blueprint aesthetic.
