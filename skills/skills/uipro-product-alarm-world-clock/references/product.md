# Alarm & World Clock

Category: Productivity

Keywords: alarm, clock, world, timezone, timer, wake, sleep, schedule, reminder, bedtime

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Deep dark + ambient glow accent + timezone gradient

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #1F1E27 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #D97706 |
| primary-foreground | #000000 |
| secondary | #F59E0B |
| secondary-foreground | #0F172A |
| accent | #6366F1 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #D97706 |

Notes: Time amber + night indigo on dark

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
- Color mood: Deep dark + ambient glow accent + timezone gradient
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle glow + Neon accents + High contrast
- Decision rules: {"if_light_mode_needed":["constraint:provide-theme-toggle"]}
- Anti-patterns: Excessive decoration + Pure white backgrounds
- Severity: HIGH

## Key considerations

Gentle wake (gradual volume). Timezone visualizer. Sleep tracking integration. Smart alarm skip. Bedtime mode.
