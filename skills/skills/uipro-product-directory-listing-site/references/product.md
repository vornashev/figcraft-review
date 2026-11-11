# Directory / Listing Site

Category: Real Estate

Keywords: directory, listing, classifieds, catalogue, business-directory, yellow-pages, venue, find, search, filter, map

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Bento Box Grid: `uipro-bento-box-grid` — [specification](../uipro-bento-box-grid/references/style.md)

## Palette

Focus: Neutral bg + category color chips + map accent + verified badge

| Token | Color |
|---|---|
| background | #ECFDF5 |
| foreground | #064E3B |
| card | #FFFFFF |
| card-foreground | #064E3B |
| muted | #E8F1F3 |
| muted-foreground | #475569 |
| border | #A7F3D0 |
| primary | #059669 |
| primary-foreground | #000000 |
| secondary | #10B981 |
| secondary-foreground | #0F172A |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #059669 |

Notes: Category green + verified badge + map accent

## Layout

Landing page pattern: Filter-Heavy Grid + Map

Dashboard style: N/A - Listing focused

## Reasoning

- Recommended pattern: Marketplace / Directory
- Color mood: Neutral bg + category color chips + map accent + verified badge
- Typography mood: Scan-friendly + Neutral typography
- Key effects: Filter chips + Map/list toggle
- Decision rules: {"must_have":["constraint:category-tree","constraint:multi-filter-sidebar","constraint:map-list-toggle","constraint:verified-badges","constraint:claim-listing"],"if_discovery_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: No trust cues + Text-heavy cards + hidden filters
- Severity: HIGH
- Reasoning: listings live or die on discovery speed, trust cues, and clear sort/filter affordances

## Key considerations

Category tree. Multi-filter sidebar. Map/list toggle. Verified badges. Reviews. Claim listing flow.
