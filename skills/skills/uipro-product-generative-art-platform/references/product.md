# Generative Art Platform

Category: AI/Chatbot

Keywords: art, generative, ai, creative, platform, gallery

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Gen Z Chaos / Maximalism: `uipro-gen-z-chaos-maximalism` — [specification](../uipro-gen-z-chaos-maximalism/references/style.md)

Secondary (alternatives):
- Bento Box Grid: `uipro-bento-box-grid` — [specification](../uipro-bento-box-grid/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

## Palette

Focus: Neutral #F5F5F5 (Canvas) + User Content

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

Notes: Canvas neutral + creative pink

## Layout

Landing page pattern: Bento Grid Showcase
- Section Order: Hero > Bento Grid (Key Features) > Detail Cards > Tech Specs > CTA
- Primary CTA Placement: Floating Action Button or Bottom of Grid
- Color Strategy: Card backgrounds: #F5F5F7 or Glass. Icons: Vibrant brand colors. Text: Dark.
- Recommended Effects: Hover card scale (1.02), video inside cards, tilt effect, staggered reveal
- Conversion Optimization: Scannable value props. High information density without clutter. Mobile stack. Keep cards usable without hover and suppress tilt/stagger/video motion under reduced motion. Pause card media offscreen/hidden and render cards in their final readable state under reduced motion.

Dashboard style: Gallery / Portfolio

## Reasoning

- Recommended pattern: Showcase + Feature-Rich
- Color mood: Neutral (#F5F5F5) + User Content
- Typography mood: Minimal + Content-focused typography
- Key effects: Gallery masonry + Minting animations
- Decision rules: {"must_have":["constraint:fast-loading","constraint:creator-attribution"]}
- Anti-patterns: Heavy chrome + Slow loading
- Severity: HIGH

## Key considerations

Content is king. Fast loading. Creator attribution. Minting flow.
