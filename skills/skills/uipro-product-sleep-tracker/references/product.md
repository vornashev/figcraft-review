# Sleep Tracker

Category: Healthcare

Keywords: sleep, tracker, alarm, cycle, quality, snore, analysis, rem, deep, smart, wake, insomnia

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

## Palette

Focus: Deep midnight blue + stars/moon accent + sleep quality gradient (poor red to great green)

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #131936 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #4338CA |
| primary-foreground | #FFFFFF |
| secondary | #6366F1 |
| secondary-foreground | #000000 |
| accent | #7C3AED |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #FFFFFF |

Notes: Night indigo + dream violet on dark

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: Healthcare Analytics

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Social Proof
- Color mood: Deep midnight blue + stars/moon accent + sleep quality gradient (poor red to great green)
- Typography mood: High contrast + Light on dark
- Key effects: Dual shadows (light+dark) + Soft press 150ms
- Decision rules: {"if_light_mode_needed":["constraint:provide-theme-toggle"],"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Pure white backgrounds
- Severity: HIGH

## Key considerations

Sleep cycle detection. Smart alarm wakes at light sleep. Snore detection. Weekly trends. Apple Health integration.
