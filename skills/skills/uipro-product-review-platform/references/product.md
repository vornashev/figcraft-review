# Review Platform

Category: E-commerce

Keywords: review, rating, yelp, trustpilot, testimonial, customer-review, star-rating, verified-purchase, pros-cons

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

## Palette

Focus: Brand primary + star gold + positive green + negative red + verified blue

| Token | Color |
|---|---|
| background | #FFFBEB |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FCF6F0 |
| muted-foreground | #475569 |
| border | #FAEEE1 |
| primary | #F59E0B |
| primary-foreground | #0F172A |
| secondary | #FBBF24 |
| secondary-foreground | #0F172A |
| accent | #16A34A |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #000000 |

Notes: Star gold + positive green + negative red

## Layout

Landing page pattern: Hero + Rating Summary + Review Feed

Dashboard style: Review Analytics Dashboard

## Reasoning

- Recommended pattern: Product Review/Ratings Focused
- Color mood: Brand primary + star gold + positive green + negative red + verified blue
- Typography mood: Readable + Review-first typography
- Key effects: Rating distribution + verified badge emphasis
- Decision rules: {"must_have":["constraint:rating-summary","constraint:verified-badge","constraint:photo-video-reviews","constraint:helpful-votes","constraint:sort-by-recency"],"if_trust_needed":["constraint:add-testimonials"],"if_conversion_focused":["constraint:add-urgency-colors"]}
- Anti-patterns: No verified badges + text-heavy pages + hidden filter controls
- Severity: HIGH
- Reasoning: review UX depends on trust signals, filtering, and fast scan of the rating spread

## Key considerations

Star rating summary with distribution. Verified purchase badge. Photo/video reviews. Helpful/upvote. Filter by rating. Response from business. Sort by recency.
