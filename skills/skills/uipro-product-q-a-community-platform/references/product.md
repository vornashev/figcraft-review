# Q&A Community Platform

Category: Social & Community

Keywords: qa, stack-overflow, question-answer, knowledge-sharing, community-qa, expert-answer, upvote, accepted-answer, reputation

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Clean white + upvote orange + accepted green + reputation gold + tag colors

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F1F5FD |
| muted-foreground | #475569 |
| border | #E4ECFC |
| primary | #2563EB |
| primary-foreground | #FFFFFF |
| secondary | #0891B2 |
| secondary-foreground | #000000 |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #2563EB |

Notes: Knowledge blue + accepted green + reputation gold

## Layout

Landing page pattern: Feed + Thread View

Dashboard style: Community Analytics Dashboard

## Reasoning

- Recommended pattern: Community/Forum Landing
- Color mood: Clean white + upvote orange + accepted green + reputation gold + tag colors
- Typography mood: Readable + Code-friendly typography
- Key effects: Vote count emphasis + code-block highlighting
- Decision rules: {"must_have":["constraint:vote-count","constraint:code-blocks","constraint:tag-filter","constraint:accepted-answer","constraint:bookmark-save"],"if_content_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: No code support + poor vote clarity + hidden accepted answer
- Severity: HIGH
- Reasoning: Q&A works when answer ranking, code readability, and tag discovery are all obvious

## Key considerations

Question list with vote count. Rich code blocks. Tag filter. Reputation system. Accepted answer highlight. Comment threads. Bookmark/save.
