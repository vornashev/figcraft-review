# White Noise & Ambient Sound

Category: Entertainment

Keywords: white noise, ambient, sound, sleep, focus, rain, nature, relax, concentration, background, noisli

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Secondary (alternatives):
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)
- Organic Biophilic: `uipro-organic-biophilic` — [specification](../uipro-organic-biophilic/references/style.md)

## Palette

Focus: Calming dark + ambient texture visual + subtle sound wave + sleep blue

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #131B2F |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #475569 |
| primary-foreground | #FFFFFF |
| secondary | #334155 |
| secondary-foreground | #FFFFFF |
| accent | #4338CA |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #FFFFFF |

Notes: Ambient grey + deep indigo on dark

## Layout

Landing page pattern: Minimal & Direct + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: N/A - Player focused

## Reasoning

- Recommended pattern: Minimal & Direct + Social Proof
- Color mood: Calming dark + ambient texture visual + subtle sound wave + sleep blue
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle glow + Neon accents + High contrast
- Decision rules: {"if_light_mode_needed":["constraint:provide-theme-toggle"],"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Excessive decoration + Pure white backgrounds
- Severity: HIGH

## Key considerations

Sound mixer with multiple simultaneous layers. Sleep timer with fade. Custom soundscapes. Offline. Background audio.
