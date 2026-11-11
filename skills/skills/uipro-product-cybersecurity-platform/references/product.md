# Cybersecurity Platform

Category: Developer Tools

Keywords: cyber, security, platform

## Styles

Primary (combine them):
- Cyberpunk UI: `uipro-cyberpunk-ui` — [specification](../uipro-cyberpunk-ui/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Secondary (alternatives):
- Neubrutalism: `uipro-neubrutalism` — [specification](../uipro-neubrutalism/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

## Palette

Focus: Matrix Green + Deep Black + Terminal feel

| Token | Color |
|---|---|
| background | #000000 |
| foreground | #E0E0E0 |
| card | #0C130E |
| card-foreground | #E0E0E0 |
| muted | #181818 |
| muted-foreground | #94A3B8 |
| border | #1F1F1F |
| primary | #00FF41 |
| primary-foreground | #0F172A |
| secondary | #0D0D0D |
| secondary-foreground | #FFFFFF |
| accent | #FF3333 |
| accent-foreground | #000000 |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #00FF41 |

Notes: Matrix green + alert red

## Layout

Landing page pattern: Trust & Authority + Real-Time
- Section Order: Hero (product + live preview or status) > Key metrics/indicators > How it works > CTA (Start trial / Contact)
- Primary CTA Placement: Primary CTA in nav + After metrics
- Color Strategy: Dark or neutral. Status colors (green/amber/red). Data-dense but scannable.
- Recommended Effects: Live data ticker, status pulse, minimal decoration
- Conversion Optimization: Offer a demo or sandbox and show trust signals. Label telemetry as live only when backed by a current source, with update time and stale state. Provide pause/hide or update-frequency controls for tickers and previews, stop offscreen/hidden work, support keyboard controls, and render a static final snapshot under reduced motion.

Dashboard style: Real-Time Monitoring + Heat Map

## Reasoning

- Recommended pattern: Trust & Authority + Real-Time
- Color mood: Matrix Green (#00FF00) + Deep Black
- Typography mood: Technical + Clear typography
- Key effects: Threat visualization + Alert animations
- Decision rules: {"must_have":["constraint:real-time-monitoring","constraint:threat-display"]}
- Anti-patterns: Light mode + Poor data viz
- Severity: HIGH

## Key considerations

Data density. Threat visualization. Dark mode default.
