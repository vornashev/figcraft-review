# Coding Bootcamp

Category: Education

Keywords: bootcamp, coding

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Cyberpunk UI: `uipro-cyberpunk-ui` — [specification](../uipro-cyberpunk-ui/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Code editor colors + Brand + Success green

| Token | Color |
|---|---|
| background | #020617 |
| foreground | #F8FAFC |
| card | #0E1223 |
| card-foreground | #F8FAFC |
| muted | #1A1E2F |
| muted-foreground | #94A3B8 |
| border | #334155 |
| primary | #0F172A |
| primary-foreground | #FFFFFF |
| secondary | #1E293B |
| secondary-foreground | #FFFFFF |
| accent | #22C55E |
| accent-foreground | #0F172A |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #FFFFFF |

Notes: Terminal dark + success green

Primary is a surface tone here (1.13:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: Student Analytics

## Reasoning

- Recommended pattern: Feature-Rich + Social Proof
- Color mood: Code editor colors + Brand + Success
- Typography mood: Technical + Clear typography
- Key effects: Terminal animations + Career outcome reveals
- Decision rules: {"must_have":["constraint:curriculum","constraint:career-outcomes"]}
- Anti-patterns: Light mode only + Hidden results
- Severity: HIGH

## Key considerations

Curriculum. Projects. Career outcomes. Alumni. Pricing. Application. Terminal aesthetic.
