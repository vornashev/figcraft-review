# Earth Observation / Satellite Imagery Viewer

Category: Other

Keywords: earth-observation, satellite, satellite-imagery, remote-sensing, sentinel, landsat, raster, ndvi, sar, change-detection, before-after, imagery-viewer, stac

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Data-Dense Dashboard: `uipro-data-dense-dashboard` — [specification](../uipro-data-dense-dashboard/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Neutral dark-grey chrome + perceptual index ramps (no rainbow)

| Token | Color |
|---|---|
| background | #111318 |
| foreground | #E5E7EB |
| card | #1A1D24 |
| card-foreground | #E5E7EB |
| muted | #23272F |
| muted-foreground | #A1A1AA |
| border | #2E333D |
| primary | #38BDF8 |
| primary-foreground | #0F172A |
| secondary | #94A3B8 |
| secondary-foreground | #0F172A |
| accent | #FBBF24 |
| accent-foreground | #000000 |
| destructive | #F87171 |
| destructive-foreground | #000000 |
| ring | #38BDF8 |

Notes: Neutral dark-grey chrome (not pure black) so imagery colors read true + amber AOI and selection accent

## Layout

Landing page pattern: N/A - Imagery exploration tool

Dashboard style: Imagery-First + Timeline + Compare

## Reasoning

- Recommended pattern: Immersive + Interactive
- Color mood: Neutral dark-grey chrome + perceptual index ramps
- Typography mood: Technical + Functional typography
- Key effects: Before/after swipe + timeline scrubbing + crossfade between dates
- Decision rules: {"must_have":["constraint:map-attribution","constraint:date-timeline","constraint:before-after-compare","constraint:index-legend"],"if_large_dataset":["constraint:cloud-cover-filter"],"if_mobile":["constraint:map-bottom-sheet"]}
- Anti-patterns: Saturated or tinted chrome around imagery + rainbow index ramps + unlabeled compare dates + unnamed band composites
- Severity: HIGH
- Reasoning: imagery is the content, so neutral chrome keeps its colors true and every date, band and scale must be labeled

## Key considerations

Imagery fills the screen with neutral chrome so image colors read true. Date timeline with cloud-cover filter. Before/after swipe or side by side with both dates labeled. Band composites named by purpose. Fixed index value ranges with a legend. Scene date, sensor and source attribution visible.
