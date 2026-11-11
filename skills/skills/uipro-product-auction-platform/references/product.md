# Auction Platform

Category: Fintech/Crypto

Keywords: auction, bid, hammer, lot, live-auction, bidding-war, estate-sale, proxibid, gavel, lot-number, reserve-price

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Real-Time Monitoring: `uipro-real-time-monitoring` — [specification](../uipro-real-time-monitoring/references/style.md)

## Palette

Focus: Dark bg + bid green + outbid red + countdown amber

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
| accent | #16A34A |
| accent-foreground | #0F172A |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #FFFFFF |

Notes: Dark luxury + bid green + outbid red + urgency

Primary is a surface tone here (1.13:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Live Auction Feed + Countdown

Dashboard style: N/A - Auction focused

## Reasoning

- Recommended pattern: Real-Time / Operations Landing
- Color mood: Dark bg + bid green + outbid red + countdown amber
- Typography mood: Bold + Urgent typography
- Key effects: Countdown timer + live bid updates
- Decision rules: {"must_have":["constraint:live-bid-updates","constraint:countdown-timer","constraint:auto-bid-ceiling","constraint:outbid-notifications","constraint:bid-history"],"if_conversion_focused":["constraint:add-urgency-colors"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Static design + No bid state + poor mobile
- Severity: HIGH
- Reasoning: auction flows need urgency, status clarity, and instant feedback on bid changes

## Key considerations

Real-time bid updates. Countdown timer urgency. Auto-bid ceiling. Outbid notifications. Bid history. Reserve price indicator.
