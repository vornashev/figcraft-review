# Password Manager

Category: Developer Tools

Keywords: password, security, vault, credentials, login, secure, encrypt, keychain, 2fa, biometric

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

Secondary (alternatives):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)

## Palette

Focus: Trust blue + security green + dark neutral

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
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #FFFFFF |

Notes: Vault dark blue + secure green

Primary is a surface tone here (1.55:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Trust & Authority + Feature-Rich
- Section Order: Hero (mission/credibility) > Proof (logos, certs, stats) > Solution overview > Clear CTA path
- Primary CTA Placement: Contact Sales / Get Quote (primary) + Nav
- Color Strategy: Navy/Grey corporate. Trust blue. Accent for CTA only.
- Recommended Effects: Logo carousel, stat counters, testimonial strip
- Conversion Optimization: Security badges. Case studies. Transparent pricing. Low-friction form. Provide pause/stop and stop the logo carousel on focus, hover, and reduced motion. Previous/next controls provide the keyboard equivalent; pause offscreen/hidden and render a static logo set under reduced motion.

Dashboard style: N/A - Vault focused

## Reasoning

- Recommended pattern: Trust & Authority + Feature-Rich
- Color mood: Trust blue + security green + dark neutral
- Typography mood: Professional + Clean hierarchy
- Key effects: Subtle hover 200ms + Smooth transitions + Clean
- Decision rules: {"if_ux_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Excessive decoration + Color-only indicators
- Severity: HIGH

## Key considerations

Security-first. Zero-knowledge architecture. Biometric unlock. Breach alert dashboard. Password generator.
