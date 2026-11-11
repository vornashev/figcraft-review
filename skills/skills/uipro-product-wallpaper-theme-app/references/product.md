# Wallpaper & Theme App

Category: Entertainment

Keywords: wallpaper, theme, background, customize, aesthetic, home-screen, lock-screen, widget, design, zedge

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

## Palette

Focus: Content-driven + trending aesthetic palettes + download accent

| Token | Color |
|---|---|
| background | #FAF5FF |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F7F3FD |
| muted-foreground | #475569 |
| border | #EFE7FC |
| primary | #7C3AED |
| primary-foreground | #FFFFFF |
| secondary | #EC4899 |
| secondary-foreground | #000000 |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Aesthetic purple + trending pink

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: N/A - Gallery focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Social Proof
- Color mood: Content-driven + trending aesthetic palettes + download accent
- Typography mood: Energetic + Bold + Large
- Key effects: Large section gaps 48px+ + Color shift hover + Scroll-snap
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Muted colors + Low energy
- Severity: HIGH

## Key considerations

Category browsing. Preview on device. Daily wallpaper auto-set. Widget matching. Creator uploads. Resolution auto-fit.
