# Card & Board Game

Category: Gaming

Keywords: card, board, chess, checkers, poker, strategy, turn-based, multiplayer, classic, tabletop

## Styles

Primary (combine them):
- 3D & Hyperrealism: `uipro-3d-and-hyperrealism` — [specification](../uipro-3d-and-hyperrealism/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

## Palette

Focus: Game-theme felt green + dark wood + card back patterns

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #0F1F2B |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #15803D |
| primary-foreground | #FFFFFF |
| secondary | #166534 |
| secondary-foreground | #FFFFFF |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #15803D |

Notes: Felt green + gold on dark

## Layout

Landing page pattern: Feature-Rich Showcase
- Section Order: Hero (value prop) > Feature grid/cards (4-6) > Use cases or benefits > Social proof or logos > CTA
- Primary CTA Placement: Hero (sticky) + After features + Bottom
- Color Strategy: Brand primary + card bg #FAFAFA. Feature icons accent. CTA contrasting.
- Recommended Effects: Feature card hover lift, scroll reveal, icon micro-interactions
- Conversion Optimization: Clear feature hierarchy. One key message per card. Strong CTA repetition.

Dashboard style: N/A - Game focused

## Reasoning

- Recommended pattern: Feature-Rich Showcase
- Color mood: Game-theme felt green + dark wood + card back patterns
- Typography mood: Bold + Clean + Sans-serif
- Key effects: Color shift hover + Fast 150ms transitions + No shadows
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Complex shadows + 3D effects
- Severity: HIGH

## Key considerations

Real-time or async multiplayer. Game state sync. Tutorial mode. Match history. ELO rating system.
