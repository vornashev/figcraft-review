# Magazine/Blog

Category: Media & Publishing

Keywords: articles, blog, content, magazine, posts, writing

## Styles

Primary (combine them):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Aurora UI: `uipro-aurora-ui` — [specification](../uipro-aurora-ui/references/style.md)

## Palette

Focus: Editorial colors + Brand primary + Clean white

| Token | Color |
|---|---|
| background | #FAFAFA |
| foreground | #09090B |
| card | #FFFFFF |
| card-foreground | #09090B |
| muted | #E8ECF0 |
| muted-foreground | #475569 |
| border | #E4E4E7 |
| primary | #18181B |
| primary-foreground | #FFFFFF |
| secondary | #3F3F46 |
| secondary-foreground | #FFFFFF |
| accent | #EC4899 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #18181B |

Notes: Editorial black + accent pink

## Layout

Landing page pattern: Storytelling-Driven + Hero-Centric
- Section Order: Intro hook > Chapter 1 (problem) > Chapter 2 (journey) > Chapter 3 (solution) > Climax CTA
- Primary CTA Placement: End of each chapter (mini) + Final climax CTA
- Color Strategy: Progressive reveal. Each chapter has distinct color. Building intensity.
- Recommended Effects: ScrollTrigger animations, parallax layers, progressive disclosure, chapter transitions
- Conversion Optimization: Keep the narrative understandable without scroll-driven effects. Use progress indicator. Mobile: simplify animations. Keep DOM reading order complete; disable parallax and scroll-scrub under reduced motion. Pause scroll animation when offscreen or hidden and render each chapter in its final readable state under reduced motion.

Dashboard style: Content Analytics

## Reasoning

- Recommended pattern: Storytelling + Hero-Centric
- Color mood: Editorial colors + Brand + Clean white
- Typography mood: Editorial + Elegant typography
- Key effects: Article transitions + Category reveals
- Decision rules: {"must_have":["constraint:article-showcase","constraint:newsletter-signup"]}
- Anti-patterns: Poor typography + Slow loading
- Severity: HIGH

## Key considerations

Article showcase. Category navigation. Author profiles. Newsletter signup. Related content. Typography-focused.
