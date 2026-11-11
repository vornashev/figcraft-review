---
name: taste
description: >-
  Judgment that keeps a design from looking machine-made: decide the brief before drawing, vary the layout from
  section to section, keep each new block coherent with what is there, give the screen to content, and run the
  pre-flight check. Use when designing a new screen, page or section, adding blocks to one, redesigning, or when a
  design "looks generic", "templated", "AI-made" or "boring".
metadata:
  group: quality
  mode: auto
  summary: бриф до макета, вариативность, анти-шаблонность
---

# Taste: decide, then draw

Tokens, components and accessibility make a design correct; taste makes it look intended. Taste never overrides the
user's needs, accessibility or the file's own design system: if they disagree, they win.

Copy is covered by `better-writing`, type details by `better-typography`, grouping and spacing by `better-layout`,
states and surfaces by `better-ui`. This skill is the decisions around them.

## Brief inference: before the first frame

A model left to its defaults draws the average. Before creating anything, write two or three lines into your reply:

- **Domain and audience**: fintech, editorial, dev tool, healthcare…; expert or first-time; calm or energetic.
- **Mood**: the one adjective the result must earn: precise, warm, expensive, editorial, brutal.
- **Layout family**: the sequence of section archetypes you will use (below).
- **Anchor**: the file's design system, the chosen style skill, or a named brand look you aim at.

If the designer gave a brief, take it from there and only fill the gaps; if you cannot name the mood and the layout
family, ask one question instead of guessing.

## The defaults to break

| Default | Instead |
|---|---|
| A headline wrapped to five lines in a narrow column | A wide, short headline (about 18–24 characters per line), tight line height |
| The same text-left, image-right row again and again | A different composition per section |
| Everything centred | A real grid, asymmetry; centre on purpose |
| Three equal feature cards | One item leads on weight and content, the rest go quieter; a dense list often beats three boxes |
| «SECTION 01», «FEATURE», «Your headline here» | Specific copy, or nothing |
| A shadow on every box | Mostly flat; hairline strokes and surface steps, restrained elevation |
| Pure #000000 on #FFFFFF | Off-black on a warm or cool white, from the file's variables |
| A rainbow of accents | One primary, at most one accent; neutrals carry the rest |
| Equal 8 px gaps everywhere | A spacing scale with big jumps between sections |
| Emoji as icons or labels | The file's icon components (or one consistent icon set), same grid and stroke |
| A coloured bar on one side of a callout or card | An icon with text for status, a full hairline stroke or a surface step |

## Variance

Never repeat a layout back to back. For a page, plan the sequence first and draw from distinct archetypes:

- **Hero**: oversized type, air, one focal element; its media bounded (below).
- **Asymmetric split**: uneven columns, 7/5 or 8/4, not 50/50.
- **Bento**: mixed tile sizes on an exact grid, tight gaps, no empty cells, every tile dense with content.
- **Editorial stack**: a narrow measure for prose, wide for media.
- **Offset / overlap**: one element breaks the grid edge, against an otherwise strict grid.
- **Band**: a full-width colour or media block that resets the rhythm.
- **Index**: dense, typographic, table-like, for specs and catalogues.

If two neighbouring sections share column structure and alignment, change one.

## Coherence when adding a block

A new block joins one system; it is not a fresh start. Inspect the neighbours first (`inspect_document`, the file's
variables and text styles) and keep:

- the same variables, text styles, radius language and the one primary plus one accent: a new block brings no new
  colour, face or radius;
- the same components (instances of the file's buttons, cards, inputs), not hand-drawn look-alikes;
- the same density and whitespace hierarchy as its neighbours;
- the same states (hover, focus, pressed, disabled variants) and the same light and dark modes.

Vary the composition, not the vocabulary. Test: screenshot it beside an existing block; if a stranger could tell they
were made separately, it fails.

## Screen economy

The viewport is scarce, most of all on a phone. The first screen shows real content and a way to act.

- No full-bleed hero: hero media takes at most about 60 % of the frame's height.
- Nothing wider than its container.
- No large hollow box: a card that takes much of the screen is mostly content, not padding.
- At 390 × 844 the main heading and at least one primary action are visible without scrolling.

When a brand look calls for full-bleed photography, keep its identity (palette, type scale, contrast), bound the
media, and say in one line that you did.

## Pre-flight check

Before you call it done, screenshot the frame and confirm:

1. No heading wraps past about three lines; body text keeps 60–75 characters per line.
2. Neighbouring sections use different archetypes.
3. One primary and at most one accent; no pure black on pure white.
4. Spacing goes outer > inner: section padding > card padding > gaps inside.
5. Depth comes from surfaces and hairlines, not a shadow on every box; one radius language.
6. Grids are exact, with no empty cells.
7. Interactive components have their states as variants.
8. No emoji, no filler labels, no unreadable button text.
9. Every colour, size and radius is bound to the file's variables and styles.

Taste and a system rule disagree: the system rule wins.
