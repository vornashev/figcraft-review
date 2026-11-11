# Financial Dashboard

Category: Fintech/Crypto

Keywords: portfolio, trading, pnl, budget, revenue, expense, cashflow, balance-sheet, investment, bank, accounting, fintech

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Data-Dense Dashboard: `uipro-data-dense-dashboard` — [specification](../uipro-data-dense-dashboard/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Dark bg + red/green alerts + trust blue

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

Notes: Dark bg + green positive indicators

Primary is a surface tone here (1.13:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: N/A - Dashboard focused

Dashboard style: Financial Dashboard

## Reasoning

- Recommended pattern: Data-Dense Dashboard
- Color mood: Dark bg + Red/Green alerts + Trust blue
- Typography mood: Clear + Readable typography
- Key effects: Real-time number animations + Alert pulse
- Decision rules: {"must_have":["constraint:real-time-updates","constraint:high-contrast"]}
- Anti-patterns: Light mode default + Slow rendering
- Severity: HIGH

## Key considerations

High contrast, real-time updates, accuracy paramount.
