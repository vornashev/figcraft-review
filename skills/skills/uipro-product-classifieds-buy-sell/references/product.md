# Classifieds / Buy-Sell

Category: E-commerce

Keywords: classifieds, buy-sell, craigslist, secondhand, marketplace-listing, for-sale, trade, flea-market, thrift, resell

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Bento Box Grid: `uipro-bento-box-grid` — [specification](../uipro-bento-box-grid/references/style.md)

## Palette

Focus: Neutral bg + price green + category chips + verified seller badge

| Token | Color |
|---|---|
| background | #EFF6FF |
| foreground | #1E40AF |
| card | #FFFFFF |
| card-foreground | #1E40AF |
| muted | #E9EFF8 |
| muted-foreground | #475569 |
| border | #BFDBFE |
| primary | #2563EB |
| primary-foreground | #FFFFFF |
| secondary | #3B82F6 |
| secondary-foreground | #000000 |
| accent | #16A34A |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Listing blue + price green + seller badge

## Layout

Landing page pattern: Filter-Heavy Grid + Map

Dashboard style: N/A - Listing focused

## Reasoning

- Recommended pattern: Marketplace / Directory
- Color mood: Neutral bg + price green + category chips + verified seller badge
- Typography mood: Scan-friendly + Marketplace typography
- Key effects: Photo-first cards + map/list toggle
- Decision rules: {"must_have":["constraint:photo-first-cards","constraint:multi-filter-sidebar","constraint:price-negotiation","constraint:location-radius","constraint:seller-reputation"],"if_discovery_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: No trust cues + text-heavy pages + hidden filters
- Severity: HIGH
- Reasoning: resale discovery depends on trust, proximity, and fast comparison of nearby inventory

## Key considerations

Category tree. Photo-first listing cards. Price negotiation. Location radius filter. Saved searches. Seller reputation. Flag/report.
