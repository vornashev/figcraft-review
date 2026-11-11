# Meme & Sticker Maker

Category: Entertainment

Keywords: meme, sticker, maker, funny, caption, template, edit, share, viral, emoji, creator, reaction

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Gen Z Chaos / Maximalism: `uipro-gen-z-chaos-maximalism` — [specification](../uipro-gen-z-chaos-maximalism/references/style.md)
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)

## Palette

Focus: Bold primary + comedic yellow + viral red + high saturation accent

| Token | Color |
|---|---|
| background | #FFFFFF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FDF4F8 |
| muted-foreground | #475569 |
| border | #FCE9F2 |
| primary | #EC4899 |
| primary-foreground | #000000 |
| secondary | #F59E0B |
| secondary-foreground | #0F172A |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #EC4899 |

Notes: Viral pink + comedy yellow + share blue

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: N/A - Creator focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Social Proof
- Color mood: Bold primary + comedic yellow + viral red + high saturation accent
- Typography mood: Bold + Clean + Sans-serif
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Complex shadows + 3D effects + Muted colors + Low energy
- Severity: HIGH

## Key considerations

Template library. Caption text overlay. Font variety. Reaction sticker packs. Share to all platforms. Fast creation.
