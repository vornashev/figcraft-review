# Citizen Science Platform

Category: Education

Keywords: citizen-science, zooniverse, crowdsourced-research, volunteer-science, public-participation, distributed-research, citizen-researcher

## Styles

Primary (combine them):
- Organic Biophilic: `uipro-organic-biophilic` — [specification](../uipro-organic-biophilic/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

## Palette

Focus: Earth green + discovery orange + volunteer badge blue + data neutral

| Token | Color |
|---|---|
| background | #F0FDF4 |
| foreground | #14532D |
| card | #FFFFFF |
| card-foreground | #14532D |
| muted | #E8F0F1 |
| muted-foreground | #475569 |
| border | #BBF7D0 |
| primary | #15803D |
| primary-foreground | #FFFFFF |
| secondary | #22C55E |
| secondary-foreground | #0F172A |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #15803D |

Notes: Discovery green + volunteer badge + data neutral

## Layout

Landing page pattern: Storytelling-Driven + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: Project Participation Dashboard

## Reasoning

- Recommended pattern: Scroll-Triggered Storytelling
- Color mood: Earth green + discovery orange + volunteer badge blue + data neutral
- Typography mood: Readable + Community-first typography
- Key effects: Progress badges + contribution feedback
- Decision rules: {"must_have":["constraint:project-cards","constraint:contribution-tracker","constraint:data-quality-feedback","constraint:community-forums","constraint:leaderboards"],"if_engagement_metric":["constraint:add-progress-animation"],"if_content_focused":["constraint:increase-playfulness"]}
- Anti-patterns: No progress feedback + reward-less contributions
- Severity: MEDIUM
- Reasoning: participation loops need visible impact, feedback, and lightweight community momentum

## Key considerations

Project cards with impact metrics. Contribution tracker. Beginner-friendly onboarding. Data quality feedback loop. Leaderboards. Community forums.
