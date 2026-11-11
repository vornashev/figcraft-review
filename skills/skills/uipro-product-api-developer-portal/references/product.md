# API Developer Portal

Category: Developer Tools

Keywords: api, developer, documentation, sdk, endpoint, integration, rest, graphql, webhook, reference, getting-started, auth

## Styles

Primary (combine them):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

Conditional (see the decision rules):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Dark code theme + Brand accent + Syntax colors

| Token | Color |
|---|---|
| background | #020617 |
| foreground | #F8FAFC |
| card | #0E1223 |
| card-foreground | #F8FAFC |
| muted | #1A1E2F |
| muted-foreground | #94A3B8 |
| border | #334155 |
| primary | #0F172A |
| primary-foreground | #FFFFFF |
| secondary | #1E293B |
| secondary-foreground | #FFFFFF |
| accent | #22C55E |
| accent-foreground | #0F172A |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #FFFFFF |

Notes: Code dark + endpoint green + syntax colors

Primary is a surface tone here (1.13:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Quick Start + Interactive Docs

Dashboard style: N/A - Documentation focused

## Reasoning

- Recommended pattern: FAQ/Documentation Landing
- Color mood: Dark code theme + Brand accent + Syntax colors
- Typography mood: Monospace + Clear typography
- Key effects: Syntax highlighting + Copy-to-clipboard samples
- Decision rules: {"must_have":["constraint:endpoint-discoverability","constraint:code-samples","constraint:auth-flow-clarity","constraint:version-switching","constraint:rate-limit-visibility"],"if_trust_needed":["constraint:prioritize-clarity"],"if_ux_focused":["style:flat-design"]}
- Anti-patterns: Buried endpoints + Broken version switching + missing rate-limit state
- Severity: HIGH
- Reasoning: developer docs win on immediate code reuse and predictable auth/version discovery

## Key considerations

Endpoint discoverability. Copy-paste code samples. Auth flow clarity. Version switching. Interactive playground. Rate limit visibility.
