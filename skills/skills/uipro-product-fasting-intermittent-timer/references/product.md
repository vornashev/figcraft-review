# Fasting & Intermittent Timer

Category: Healthcare

Keywords: fasting, intermittent, 16:8, timer, fast, eating, window, keto, diet, zero, weight, protocol

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Secondary (alternatives):
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Fasting deep blue/purple + eating window green + timeline neutral

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #151D39 |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #6366F1 |
| primary-foreground | #000000 |
| secondary | #4338CA |
| secondary-foreground | #FFFFFF |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #6366F1 |

Notes: Fasting indigo on dark + eating green

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: N/A - Timer focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Social Proof
- Color mood: Fasting deep blue/purple + eating window green + timeline neutral
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle glow + Neon accents + High contrast
- Decision rules: {"if_light_mode_needed":["constraint:provide-theme-toggle"],"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Excessive decoration + Pure white backgrounds
- Severity: HIGH

## Key considerations

Protocol selector (16:8, 18:6, OMAD). Circular countdown timer. Fasting history log. Tips during fast. Electrolytes.
