# Trivia & Quiz Game

Category: Gaming

Keywords: trivia, quiz, knowledge, question, answer, challenge, leaderboard, fact, brain, compete

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)

Secondary (alternatives):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Energetic blue + correct green + incorrect red + leaderboard gold

| Token | Color |
|---|---|
| background | #EFF6FF |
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
| accent | #F59E0B |
| accent-foreground | #0F172A |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Quiz blue + gold leaderboard

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: Leaderboard Analytics

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Social Proof
- Color mood: Energetic blue + correct green + incorrect red + leaderboard gold
- Typography mood: Energetic + Bold + Large
- Key effects: Haptic feedback + Small 50-100ms animations
- Decision rules: {"if_trust_needed":["constraint:add-testimonials"]}
- Anti-patterns: Muted colors + Low energy
- Severity: HIGH

## Key considerations

Timer pressure UX. Category selection. Streak system. Real-time multiplayer. Daily quiz mode.
