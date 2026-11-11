# Crowdfunding Platform

Category: Fintech/Crypto

Keywords: crowdfunding, kickstarter, indiegogo, campaign, backer, pledge, funding-goal, stretch-goal, reward-tier, all-or-nothing

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Editorial Grid / Magazine: `uipro-editorial-grid-magazine` — [specification](../uipro-editorial-grid-magazine/references/style.md)

## Palette

Focus: Brand primary + funding progress green + urgency amber + reward tier colors

| Token | Color |
|---|---|
| background | #FFFBEB |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FCF6F0 |
| muted-foreground | #475569 |
| border | #FAEEE1 |
| primary | #D97706 |
| primary-foreground | #000000 |
| secondary | #F59E0B |
| secondary-foreground | #0F172A |
| accent | #16A34A |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #D97706 |

Notes: Funding progress amber + goal green + urgency

## Layout

Landing page pattern: Storytelling-Driven + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: Campaign Analytics Dashboard

## Reasoning

- Recommended pattern: Scroll-Triggered Storytelling
- Color mood: Brand primary + funding progress green + urgency amber + reward tier colors
- Typography mood: Emotional + High-contrast typography
- Key effects: Progress bar + reward-tier animations
- Decision rules: {"must_have":["constraint:progress-bar","constraint:reward-tier-selector","constraint:backer-count","constraint:countdown-timer","constraint:updates-feed"],"if_conversion_focused":["constraint:add-urgency-colors"],"if_engagement_metric":["constraint:add-progress-animation"]}
- Anti-patterns: Static design + no progress bar + weak social proof
- Severity: HIGH
- Reasoning: crowdfunding conversion rises when progress, scarcity, and creator story stay visible

## Key considerations

Funding progress bar with % goal. Reward tier selector. Backer count. Countdown timer. Updates feed. Creator profile. Risk/disclaimer section.
