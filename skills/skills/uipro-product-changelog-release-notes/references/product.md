# Changelog / Release Notes

Category: Developer Tools

Keywords: changelog, release-notes, version-history, whats-new, product-updates, semver, patch-notes, release-tracker

## Styles

Primary (combine them):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)

Secondary (alternatives):
- Swiss Modernism 2.0: `uipro-swiss-modernism-2-0` — [specification](../uipro-swiss-modernism-2-0/references/style.md)
- Editorial Grid / Magazine: `uipro-editorial-grid-magazine` — [specification](../uipro-editorial-grid-magazine/references/style.md)

## Palette

Focus: Neutral bg + version badge colors (feat=green, fix=blue, breaking=red) + date grey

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
| accent | #059669 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #475569 |

Notes: Feature green + fix blue + breaking red badges

## Layout

Landing page pattern: Timeline + Version List

Dashboard style: N/A - Documentation focused

## Reasoning

- Recommended pattern: Newsletter / Content First
- Color mood: Neutral bg + version badge colors + date grey
- Typography mood: Neutral + Versioned hierarchy
- Key effects: Timeline transitions + version badges
- Decision rules: {"must_have":["constraint:chronological-feed","constraint:semver-badges","constraint:breaking-change-warnings","constraint:copy-paste-install","constraint:version-search"],"if_content_focused":["constraint:prioritize-clarity"],"if_low_performance":["constraint:reduce-motion"]}
- Anti-patterns: No chronological order + no version tags + noisy marketing copy
- Severity: MEDIUM
- Reasoning: release notes should be skimmable, versioned, and safe to scan for breaking changes

## Key considerations

Chronological release feed. Semver badges. Breaking change warnings. Copy-paste install commands. Subscribe to feed. Search by version.
