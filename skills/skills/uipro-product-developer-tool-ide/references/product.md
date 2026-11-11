# Developer Tool / IDE

Category: Developer Tools

Keywords: dev, developer, tool, ide

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Bento Box Grid: `uipro-bento-box-grid` — [specification](../uipro-bento-box-grid/references/style.md)

## Palette

Focus: Dark syntax theme colors + Blue focus

| Token | Color |
|---|---|
| background | #0F172A |
| foreground | #F8FAFC |
| card | #1B2336 |
| card-foreground | #F8FAFC |
| muted | #272F42 |
| muted-foreground | #94A3B8 |
| border | #475569 |
| primary | #1E293B |
| primary-foreground | #FFFFFF |
| secondary | #334155 |
| secondary-foreground | #FFFFFF |
| accent | #22C55E |
| accent-foreground | #0F172A |
| destructive | #EF4444 |
| destructive-foreground | #000000 |
| ring | #FFFFFF |

Notes: Code dark + run green

Primary is a surface tone here (1.22:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Minimal & Direct + Documentation

Dashboard style: Real-Time Monitor + Terminal

## Reasoning

- Recommended pattern: Minimal + Documentation
- Color mood: Dark syntax theme + Blue focus
- Typography mood: Monospace + Functional typography
- Key effects: Syntax highlighting + Command palette
- Decision rules: {"must_have":["constraint:keyboard-shortcuts","constraint:documentation"]}
- Anti-patterns: Light mode default + Slow performance
- Severity: HIGH

## Key considerations

Keyboard shortcuts. Syntax highlighting. Fast performance.
