# Event Management

Category: Events

Keywords: conference, event, management, meetup, registration, ticket

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

## Palette

Focus: Event theme colors + Excitement accents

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
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Excitement purple + action orange [Accent adjusted from #F97316]

## Layout

Landing page pattern: Hero-Centric Design + Feature-Rich
- Section Order: Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA
- Primary CTA Placement: Hero dominant (center/bottom) + Sticky nav CTA
- Color Strategy: Hero: High-impact visual. Minimal text. Verify CTA label text against the button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Hero parallax or video, CTA pulse on scroll, minimal chrome
- Conversion Optimization: One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.

Dashboard style: Event Analytics

## Reasoning

- Recommended pattern: Hero-Centric + Feature-Rich
- Color mood: Event theme colors + Excitement accents
- Typography mood: Bold + Engaging typography
- Key effects: Countdown timer + Registration flow
- Decision rules: {"must_have":["constraint:registration","constraint:agenda-display"]}
- Anti-patterns: Confusing registration + No countdown
- Severity: HIGH

## Key considerations

Event showcase. Registration. Agenda. Speakers. Sponsors. Ticket sales. Countdown timer.
