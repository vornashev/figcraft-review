# Link-in-Bio Page Builder

Category: Creative

Keywords: bio, link, linktree, personal, page, creator, social, portfolio, profile, landing, custom

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Bento Box Grid: `uipro-bento-box-grid` — [specification](../uipro-bento-box-grid/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Brand-customizable + accent link color + clean white canvas

| Token | Color |
|---|---|
| background | #FFFFFF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F1F5FD |
| muted-foreground | #475569 |
| border | #E4ECFC |
| primary | #2563EB |
| primary-foreground | #FFFFFF |
| secondary | #7C3AED |
| secondary-foreground | #FFFFFF |
| accent | #EC4899 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Brand blue + creator purple

## Layout

Landing page pattern: Conversion-Optimized + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: Analytics (click tracking)

## Reasoning

- Recommended pattern: Conversion-Optimized + Social Proof
- Color mood: Brand-customizable + accent link color + clean white canvas
- Typography mood: Energetic + Bold + Large
- Key effects: Large section gaps 48px+ + Color shift hover + Scroll-snap
- Decision rules: {"if_conversion_focused":["constraint:add-urgency-colors"],"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Muted colors + Low energy
- Severity: HIGH

## Key considerations

Drag-drop builder. Theme templates. Click analytics. Custom domain. Social icon integration. QR code export.
