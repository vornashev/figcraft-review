# Casual Puzzle Game

Category: Gaming

Keywords: puzzle, casual, match, brain, game, relaxing, level, tiles, logic, block, three

## Styles

Primary (combine them):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

## Palette

Focus: Cheerful pastels + progression gradient + reward gold + bright accent

| Token | Color |
|---|---|
| background | #FDF2F8 |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FDF4F8 |
| muted-foreground | #475569 |
| border | #FCE9F2 |
| primary | #EC4899 |
| primary-foreground | #000000 |
| secondary | #8B5CF6 |
| secondary-foreground | #000000 |
| accent | #F59E0B |
| accent-foreground | #0F172A |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #EC4899 |

Notes: Cheerful pink + reward gold

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: N/A - Game focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Social Proof
- Color mood: Cheerful pastels + progression gradient + reward gold + bright accent
- Typography mood: Playful + Rounded + Friendly
- Key effects: Multi-layer shadows + Spring bounce + Soft press 200ms
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Muted colors + Low energy
- Severity: HIGH

## Key considerations

Satisfying match/clear animations. Progressive difficulty. Daily challenges. No-skip tutorials. Offline play.
