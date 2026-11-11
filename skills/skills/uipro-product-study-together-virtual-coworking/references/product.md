# Study Together / Virtual Coworking

Category: Education

Keywords: study, focus, cowork, pomodoro, virtual, together, session, accountability, live, stream, room

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

Secondary (alternatives):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

## Palette

Focus: Calm focus blue + session progress indicator + ambient warm neutrals

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F1F5FD |
| muted-foreground | #475569 |
| border | #E4ECFC |
| primary | #2563EB |
| primary-foreground | #FFFFFF |
| secondary | #3B82F6 |
| secondary-foreground | #000000 |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Focus blue + session green

## Layout

Landing page pattern: Social Proof-Focused + Feature-Rich
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: User Behavior Analytics

## Reasoning

- Recommended pattern: Social Proof-Focused + Feature-Rich
- Color mood: Calm focus blue + session progress indicator + ambient warm neutrals
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle hover 200ms + Smooth transitions + Clean
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

Live study rooms with video/avatar presence. Shared focus timer. Ambient music. Goals sharing. Streak accountability.
