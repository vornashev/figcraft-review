# AI Photo & Avatar Generator

Category: AI/Chatbot

Keywords: ai, photo, avatar, lensa, portrait, generate, selfie, style, filter, prisma, art

## Styles

Primary (combine them):
- AI-Native UI: `uipro-ai-native-ui` — [specification](../uipro-ai-native-ui/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

## Palette

Focus: AI purple + aurora gradients + before/after neutral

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
| secondary | #6366F1 |
| secondary-foreground | #000000 |
| accent | #EC4899 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: AI purple + generation pink

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: N/A - Generation focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Social Proof
- Color mood: AI purple + aurora gradients + before/after neutral
- Typography mood: Elegant + Gradient-friendly
- Key effects: Flowing gradients 8-12s + Color morphing
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Inconsistent styling + Poor contrast ratios
- Severity: HIGH

## Key considerations

Style selection. Multiple output variations. Privacy policy prominent. Fast generation. Credits/subscription system.
