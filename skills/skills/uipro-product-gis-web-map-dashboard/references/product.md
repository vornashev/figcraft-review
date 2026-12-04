# GIS / Web Map Dashboard

Category: Other

Keywords: gis, webgis, web-map, geospatial, geospatial-platform, mapping-platform, spatial-analytics, map-dashboard, choropleth, map-layers, basemap, maplibre, leaflet, openlayers, mapbox, arcgis

## Styles

Primary (combine them):
- Data-Dense Dashboard: `uipro-data-dense-dashboard` — [specification](../uipro-data-dense-dashboard/references/style.md)
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)

Secondary (alternatives):
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

## Palette

Focus: Muted basemap + one UI accent + colorblind-safe data ramps

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #0F172A |
| card | #FFFFFF |
| card-foreground | #0F172A |
| muted | #F1F5F9 |
| muted-foreground | #475569 |
| border | #CBD5E1 |
| primary | #0F766E |
| primary-foreground | #FFFFFF |
| secondary | #334155 |
| secondary-foreground | #FFFFFF |
| accent | #EA580C |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0F766E |

Notes: Teal chrome + orange selection accent; data layers use colorblind-safe ramps and keep these UI hues out of them

## Layout

Landing page pattern: N/A - Map-first tool

Dashboard style: Map-First + Layer Panel + Linked List

## Reasoning

- Recommended pattern: Real-Time Monitoring
- Color mood: Muted basemap + one UI accent + colorblind-safe data ramps
- Typography mood: Clear + Functional typography
- Key effects: Hover highlight + click for details + linked map and list selection + camera moves skipped under reduced motion
- Decision rules: {"must_have":["constraint:map-attribution","constraint:map-legend","constraint:map-text-alternative","constraint:colorblind-safe-ramps"],"if_large_dataset":["constraint:cluster-points","constraint:vector-tiles"],"if_mobile":["constraint:map-bottom-sheet"],"if_ux_focused":["constraint:keyboard-map-controls"]}
- Anti-patterns: Glass panels over the map + rainbow ramps + hidden attribution + raw-count choropleths + color-only status
- Severity: HIGH
- Reasoning: map users read the data layer first, so the chrome stays quiet and every encoding is explained by a visible legend

## Key considerations

Map is the main region with a side panel for layers, legend and filters. Attribution always visible. Normalized choropleths. Map and list selection stay in sync. Keyboard and non-drag map controls. Text summary or table for the map. Bottom sheet on mobile.
