# Conference / Symposium Landing Page

Category: Events

Keywords: conference, symposium, summit, cfp, call-for-papers, speaker-lineup, registration, venue, proceedings, keynote, track

## Styles

Primary (combine them):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Editorial Grid / Magazine: `uipro-editorial-grid-magazine` — [specification](../uipro-editorial-grid-magazine/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Academic navy + track color chips + gold keynote + neutral white

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #E9EEF5 |
| muted-foreground | #475569 |
| border | #CBD5E1 |
| primary | #1E3A5F |
| primary-foreground | #FFFFFF |
| secondary | #2563EB |
| secondary-foreground | #FFFFFF |
| accent | #A16207 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #1E3A5F |

Notes: Academic navy + gold keynote + track chips

## Layout

Landing page pattern: Hero + Agenda + CFP

Dashboard style: N/A - Event focused

## Reasoning

- Recommended pattern: Event/Conference Landing
- Color mood: Academic navy + track color chips + gold keynote + neutral white
- Typography mood: Academic + Hierarchical typography
- Key effects: Speaker grid + agenda reveal
- Decision rules: {"must_have":["constraint:speaker-grid","constraint:multi-track-agenda","constraint:cfp-countdown","constraint:venue-map","constraint:sponsor-tiers"],"if_trust_needed":["constraint:prioritize-clarity"],"if_conversion_focused":["constraint:add-urgency-colors"]}
- Anti-patterns: Ornate design + unclear schedule + hidden speaker info
- Severity: MEDIUM
- Reasoning: event pages need strong credibility, schedule clarity, and deadline pressure

## Key considerations

Speaker grid. Multi-track agenda. CFP deadline countdown. Venue map. Sponsor tiers. Early-bird pricing. Proceedings download.
