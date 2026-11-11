# Analytics Dashboard

Category: SaaS

Keywords: kpi, metric, funnel, conversion, cohort, retention, segment, attribution, ab-test, dashboard-data, business-intelligence

## Styles

Primary (combine them):
- Data-Dense Dashboard: `uipro-data-dense-dashboard` — [specification](../uipro-data-dense-dashboard/references/style.md)
- Heat Map & Heatmap Style: `uipro-heat-map-and-heatmap-style` — [specification](../uipro-heat-map-and-heatmap-style/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

## Palette

Focus: Cool→Hot gradients + neutral grey

| Token | Color |
|---|---|
| background | #F8FAFC |
| foreground | #1E3A8A |
| card | #FFFFFF |
| card-foreground | #1E3A8A |
| muted | #E9EEF6 |
| muted-foreground | #475569 |
| border | #DBEAFE |
| primary | #1E40AF |
| primary-foreground | #FFFFFF |
| secondary | #3B82F6 |
| secondary-foreground | #000000 |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #1E40AF |

Notes: Blue data + amber highlights [Accent adjusted from #F59E0B]

## Layout

Landing page pattern: N/A - Analytics focused

Dashboard style: Drill-Down Analytics + Comparative

## Reasoning

- Recommended pattern: Data-Dense + Drill-Down
- Color mood: Cool→Hot gradients + Neutral grey
- Typography mood: Clear + Functional typography
- Key effects: Hover tooltips + Chart zoom + Filter animations
- Decision rules: {"must_have":["constraint:data-export"],"if_large_dataset":["constraint:virtualize-lists"]}
- Anti-patterns: Ornate design + No filtering
- Severity: HIGH

## Key considerations

Clarity > aesthetics. Color-coded data priority.
