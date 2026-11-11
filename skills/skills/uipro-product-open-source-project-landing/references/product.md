# Open Source Project Landing

Category: Developer Tools

Keywords: open-source, github-project, oss, contributor, star, fork, pull-request, maintainer, sponsoring, readme, repository

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Conditional (see the decision rules):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

## Palette

Focus: Dark bg + language color bar + star gold + fork silver + sponsor purple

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
| accent | #A16207 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #FFFFFF |

Notes: Dark code + star gold + fork silver + sponsor purple

Primary is a surface tone here (1.13:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Hero + Install + Contribute

Dashboard style: Contributor Analytics Dashboard

## Reasoning

- Recommended pattern: Hero + Features + CTA
- Color mood: Dark bg + language color bar + star gold + fork silver + sponsor purple
- Typography mood: Technical + Clear typography
- Key effects: Install-command copy + contributor stats
- Decision rules: {"must_have":["constraint:install-command","constraint:contributor-stats","constraint:language-bar","constraint:issue-pr-status","constraint:sponsor-cta"],"if_trust_needed":["constraint:prioritize-clarity"],"if_content_focused":["style:flat-design"]}
- Anti-patterns: No install command + weak contributor proof + marketing fluff
- Severity: MEDIUM
- Reasoning: open-source landings succeed when setup, social proof, and maintenance status are immediate

## Key considerations

Star/fork count badges. Install command (copy-paste). Language breakdown bar. Top contributors grid. Sponsor CTA. Documentation link. Issue/pr status.
