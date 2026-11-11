# Timer & Pomodoro

Category: Productivity

Keywords: timer, pomodoro, countdown, stopwatch, focus, clock, productivity, interval

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)

Secondary (alternatives):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

## Palette

Focus: High-contrast on dark + focus red/amber + break green

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #1F1829 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #DC2626 |
| primary-foreground | #FFFFFF |
| secondary | #EF4444 |
| secondary-foreground | #000000 |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #DC2626 |

Notes: Focus red on dark + break green

## Layout

Landing page pattern: Minimal & Direct
- Section Order: Hero headline > Short description > Benefit bullets (3 max) > CTA > Footer
- Primary CTA Placement: Center, large CTA button
- Color Strategy: Minimalist: Brand + white #FFFFFF + accent. Verify CTA label text against its button fill at 4.5:1 minimum; use 7:1 only for an explicit AAA normal-text target.
- Recommended Effects: Minimal hover effects. Smooth scroll. CTA scale on hover (subtle)
- Conversion Optimization: Single CTA focus. Large typography. Lots of whitespace. No nav clutter. Mobile-first.

Dashboard style: N/A - Utility focused

## Reasoning

- Recommended pattern: Minimal & Direct
- Color mood: High-contrast on dark + focus red/amber + break green
- Typography mood: Professional + Clean hierarchy
- Key effects: Dual shadows (light+dark) + Soft press 150ms
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration
- Severity: HIGH

## Key considerations

Large centered countdown digits. Circular progress ring. Session/break auto-switch. Session history log. Custom interval settings. Sound + haptic alerts. Focus stats chart.
