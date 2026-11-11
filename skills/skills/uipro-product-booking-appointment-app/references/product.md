# Booking & Appointment App

Category: SaaS

Keywords: booking, appointment, schedule, calendar, reservation, slot, service

## Styles

Primary (combine them):
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

## Palette

Focus: Trust blue + available green + booked grey + confirm accent

| Token | Color |
|---|---|
| background | #F0F9FF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #EFF7FB |
| muted-foreground | #475569 |
| border | #E0F0F8 |
| primary | #0284C7 |
| primary-foreground | #000000 |
| secondary | #0EA5E9 |
| secondary-foreground | #000000 |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0284C7 |

Notes: Calendar blue + available green

## Layout

Landing page pattern: Conversion-Optimized
- Section Order: Hero > Step 1 (problem) > Step 2 (solution) > Step 3 (action) > CTA progression
- Primary CTA Placement: Each step: mini-CTA. Final: main CTA
- Color Strategy: Step colors: 1 (Red/Problem), 2 (Orange/Process), 3 (Green/Solution). CTA: Brand color
- Recommended Effects: Step number animations, progress bar fill, step transitions smooth scroll
- Conversion Optimization: Progressive disclosure. Show only essential info per step. Use progress indicators. Multiple CTAs.

Dashboard style: Drill-Down Analytics

## Reasoning

- Recommended pattern: Conversion-Optimized
- Color mood: Trust blue + available green + booked grey + confirm accent
- Typography mood: Bold + Clean + Sans-serif
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_conversion_focused":["constraint:add-urgency-colors"]}
- Anti-patterns: Complex shadows + 3D effects
- Severity: HIGH

## Key considerations

Calendar strip or month picker. Available time-slot grid. Service + staff selector. Confirmation summary. Reminder push. Reschedule/cancel flow. Two-sided (provider ↔ client).
