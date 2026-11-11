# VPN & Privacy Tool

Category: Developer Tools

Keywords: vpn, privacy, secure, anonymous, encrypt, proxy, ip, protect, shield, network, nordvpn

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Secondary (alternatives):
- Cyberpunk UI: `uipro-cyberpunk-ui` — [specification](../uipro-cyberpunk-ui/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Dark shield blue + connected green + disconnected red + trust accent

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #FFFFFF |
| card | #192134 |
| card-foreground | #FFFFFF |
| muted | #10192E |
| muted-foreground | #94A3B8 |
| border | rgba(255,255,255,0.08) |
| primary | #1E3A5F |
| primary-foreground | #FFFFFF |
| secondary | #334155 |
| secondary-foreground | #FFFFFF |
| accent | #22C55E |
| accent-foreground | #0F172A |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #FFFFFF |

Notes: Shield dark + connected green

Primary is a surface tone here (1.55:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Trust & Authority + Conversion-Optimized
- Section Order: Hero (mission/credibility) > Proof (logos, certs, stats) > Solution overview > Clear CTA path
- Primary CTA Placement: Contact Sales / Get Quote (primary) + Nav
- Color Strategy: Navy/Grey corporate. Trust blue. Accent for CTA only.
- Recommended Effects: Logo carousel, stat counters, testimonial strip
- Conversion Optimization: Security badges. Case studies. Transparent pricing. Low-friction form. Provide pause/stop and stop the logo carousel on focus, hover, and reduced motion. Previous/next controls provide the keyboard equivalent; pause offscreen/hidden and render a static logo set under reduced motion.

Dashboard style: N/A - Connection focused

## Reasoning

- Recommended pattern: Trust & Authority + Conversion-Optimized
- Color mood: Dark shield blue + connected green + disconnected red + trust accent
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle glow + Neon accents + High contrast
- Decision rules: {"if_light_mode_needed":["constraint:provide-theme-toggle"],"if_conversion_focused":["constraint:add-urgency-colors"]}
- Anti-patterns: Excessive decoration + Pure white backgrounds
- Severity: HIGH

## Key considerations

One-tap connect. Server selection by country. No-log policy prominent. Speed indicator. Kill switch. Protocol choice.
