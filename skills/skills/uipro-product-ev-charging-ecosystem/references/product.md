# EV/Charging Ecosystem

Category: Travel

Keywords: charging, ecosystem, ev

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Organic Biophilic: `uipro-organic-biophilic` — [specification](../uipro-organic-biophilic/references/style.md)

## Palette

Focus: Electric Blue (#009CD1) + Green

| Token | Color |
|---|---|
| background | #ECFEFF |
| foreground | #164E63 |
| card | #FFFFFF |
| card-foreground | #164E63 |
| muted | #E8F1F6 |
| muted-foreground | #475569 |
| border | #A5F3FC |
| primary | #0891B2 |
| primary-foreground | #000000 |
| secondary | #22D3EE |
| secondary-foreground | #0F172A |
| accent | #16A34A |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0891B2 |

Notes: Electric cyan + eco green [Accent adjusted from #22C55E]

## Layout

Landing page pattern: Hero-Centric Design
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: Energy/Utilities Dashboard

## Reasoning

- Recommended pattern: Hero-Centric + Feature-Rich
- Color mood: Electric Blue (#009CD1) + Green
- Typography mood: Modern + Clear typography
- Key effects: Range estimation animations + Map interactions
- Decision rules: {"must_have":["constraint:charging-map","constraint:range-calculator"]}
- Anti-patterns: Poor map UX + Hidden costs
- Severity: HIGH

## Key considerations

Charging station maps. Range estimation. Cost calculation. Environmental impact.
