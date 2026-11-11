# Marketplace (P2P)

Category: E-commerce

Keywords: buyers, listings, marketplace, p, platform, sellers

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Micro-interactions: `uipro-micro-interactions` — [specification](../uipro-micro-interactions/references/style.md)
- Bento Box Grid: `uipro-bento-box-grid` — [specification](../uipro-bento-box-grid/references/style.md)

## Palette

Focus: Trust colors + Category colors + Success green

| Token | Color |
|---|---|
| background | #FAF5FF |
| foreground | #4C1D95 |
| card | #FFFFFF |
| card-foreground | #4C1D95 |
| muted | #ECEEF9 |
| muted-foreground | #475569 |
| border | #DDD6FE |
| primary | #7C3AED |
| primary-foreground | #FFFFFF |
| secondary | #A78BFA |
| secondary-foreground | #0F172A |
| accent | #16A34A |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #7C3AED |

Notes: Trust purple + transaction green [Accent adjusted from #22C55E]

## Layout

Landing page pattern: Feature-Rich Showcase + Social Proof
- Section Order: Hero > Problem statement > Solution overview > Testimonials carousel > CTA
- Primary CTA Placement: Hero (sticky) + Post-testimonials
- Color Strategy: Hero: Brand color. Testimonials: Light bg #F5F5F5. Quotes: Italic, muted color #666. CTA: Vibrant
- Recommended Effects: Testimonial carousel slide animations, quote marks animations, avatar fade-in
- Conversion Optimization: Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.

Dashboard style: E-commerce Analytics

## Reasoning

- Recommended pattern: Feature-Rich Showcase + Social Proof
- Color mood: Trust colors + Category colors + Success green
- Typography mood: Modern + Engaging typography
- Key effects: Review star animations + Listing hover effects
- Decision rules: {"must_have":["constraint:seller-profiles","constraint:secure-payment"]}
- Anti-patterns: Low trust signals + Confusing layout
- Severity: HIGH

## Key considerations

Seller/buyer profiles. Listings. Reviews/ratings. Secure payment. Messaging. Search/filter. Trust badges.
