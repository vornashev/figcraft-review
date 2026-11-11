# Gift & Wishlist

Category: Lifestyle

Keywords: gift, wishlist, present, birthday, occasion, registry, idea, shop, list, share, surprise

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

Secondary (alternatives):
- Claymorphism: `uipro-claymorphism` — [specification](../uipro-claymorphism/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Celebration warm pink/gold/red + category colors + surprise accent

| Token | Color |
|---|---|
| background | #FFF1F2 |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #FCF1F1 |
| muted-foreground | #475569 |
| border | #FAE4E4 |
| primary | #DC2626 |
| primary-foreground | #FFFFFF |
| secondary | #D97706 |
| secondary-foreground | #000000 |
| accent | #EC4899 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #DC2626 |

Notes: Gift red + gold + surprise pink

## Layout

Landing page pattern: Minimal & Direct + Conversion
- Section Order: Hero > Step 1 (problem) > Step 2 (solution) > Step 3 (action) > CTA progression
- Primary CTA Placement: Each step: mini-CTA. Final: main CTA
- Color Strategy: Step colors: 1 (Red/Problem), 2 (Orange/Process), 3 (Green/Solution). CTA: Brand color
- Recommended Effects: Step number animations, progress bar fill, step transitions smooth scroll
- Conversion Optimization: Progressive disclosure. Show only essential info per step. Use progress indicators. Multiple CTAs.

Dashboard style: N/A - List focused

## Reasoning

- Recommended pattern: Minimal & Direct + Conversion
- Color mood: Celebration warm pink/gold/red + category colors + surprise accent
- Typography mood: Energetic + Bold + Large
- Key effects: Large section gaps 48px+ + Color shift hover + Scroll-snap
- Decision rules: {"if_conversion_focused":["constraint:add-urgency-colors"]}
- Anti-patterns: Muted colors + Low energy
- Severity: HIGH

## Key considerations

Add from any URL. Price range filter. Reserved-by-others system. Occasion calendar. Collaborative list. Surprise mode.
