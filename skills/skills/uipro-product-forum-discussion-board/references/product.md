# Forum / Discussion Board

Category: Social & Community

Keywords: forum, discussion, thread, post, reply, community, comment, moderation, subreddit, stackexchange, topic

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

## Palette

Focus: Dark neutral + topic accent colors + unread indicator + reputation badge

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #1E293B |
| card | #FFFFFF |
| card-foreground | #1E293B |
| muted | #EAEFF3 |
| muted-foreground | #475569 |
| border | #E2E8F0 |
| primary | #475569 |
| primary-foreground | #FFFFFF |
| secondary | #64748B |
| secondary-foreground | #FFFFFF |
| accent | #2563EB |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #475569 |

Notes: Neutral grey + topic accent + unread indicator

## Layout

Landing page pattern: Feed + Thread View

Dashboard style: N/A - Discussion focused

## Reasoning

- Recommended pattern: Community/Forum Landing
- Color mood: Dark neutral + topic accent colors + unread indicator + reputation badge
- Typography mood: Readable + Community-first typography
- Key effects: Thread expand/collapse + Reply composer cues
- Decision rules: {"must_have":["constraint:thread-list","constraint:reply-composer","constraint:vote-signals","constraint:moderation-tools","constraint:user-badges"],"if_content_focused":["constraint:prioritize-clarity"],"if_ux_focused":["constraint:optimize-touch-targets"]}
- Anti-patterns: No moderation cues + cluttered threads + hidden post state
- Severity: HIGH
- Reasoning: discussion UX depends on scan-friendly threads, reputation cues, and visible moderation states

## Key considerations

Thread list with pagination. Rich text editor. Quote/mention system. Upvote/downvote. User badges. Moderation tools.
