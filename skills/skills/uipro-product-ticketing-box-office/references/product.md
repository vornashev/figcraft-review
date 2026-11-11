# Ticketing / Box Office

Category: Events

Keywords: ticketing, box-office, eventbrite, ticket-sales, seat-selection, will-call, qr-ticket, venue-capacity, will-call-pickup

## Styles

Primary (combine them):
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)
- Motion-Driven: `uipro-motion-driven` — [specification](../uipro-motion-driven/references/style.md)

Secondary (alternatives):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Glassmorphism: `uipro-glassmorphism` — [specification](../uipro-glassmorphism/references/style.md)

## Palette

Focus: Event theme colors + available green + sold-out red + seat map neutral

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

Notes: Event theme colors + available green + sold-out red

Primary is a surface tone here (1.13:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Event Grid + Seat Map

Dashboard style: Sales Analytics Dashboard

## Reasoning

- Recommended pattern: Event/Conference Landing
- Color mood: Event theme colors + available green + sold-out red + seat map neutral
- Typography mood: Bold + Event typography
- Key effects: Seat-map hover states + countdown urgency
- Decision rules: {"must_have":["constraint:event-cards","constraint:seat-map","constraint:cart-countdown","constraint:qr-ticket","constraint:refund-policy"],"if_conversion_focused":["constraint:add-urgency-colors"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: No seat-map feedback + hidden fees + weak mobile
- Severity: HIGH
- Reasoning: ticketing must make inventory, urgency, and purchase confidence visible at once

## Key considerations

Event cards with date/venue. Interactive seat map. Cart with countdown. QR code ticket. Will-call pickup. Group discounts. Refund policy.
