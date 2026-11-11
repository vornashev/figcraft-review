# Inventory & Stock Management

Category: SaaS

Keywords: inventory, stock, warehouse, product, barcode, supply, sku, management

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Functional neutral + status traffic-light (green/amber/red) + scanner accent

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F2F3F4 |
| muted-foreground | #475569 |
| border | #E6E8EA |
| primary | #334155 |
| primary-foreground | #FFFFFF |
| secondary | #475569 |
| secondary-foreground | #FFFFFF |
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #334155 |

Notes: Industrial slate + stock green

## Layout

Landing page pattern: Feature-Rich Showcase
- Section Order: Hero (value prop) > Feature grid/cards (4-6) > Use cases or benefits > Social proof or logos > CTA
- Primary CTA Placement: Hero (sticky) + After features + Bottom
- Color Strategy: Brand primary + card bg #FAFAFA. Feature icons accent. CTA contrasting.
- Recommended Effects: Feature card hover lift, scroll reveal, icon micro-interactions
- Conversion Optimization: Clear feature hierarchy. One key message per card. Strong CTA repetition.

Dashboard style: Real-Time Monitoring + Data-Dense

## Reasoning

- Recommended pattern: Feature-Rich Showcase
- Color mood: Functional neutral + status traffic-light (green/amber/red) + scanner accent
- Typography mood: Professional + Clean hierarchy
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration + Complex shadows + 3D effects
- Severity: HIGH

## Key considerations

Product list/grid with thumbnails. Barcode/QR scanner. Stock level badges. Low-stock alert banner. Category/location filter. Batch edit. Reorder trigger. Audit log.
