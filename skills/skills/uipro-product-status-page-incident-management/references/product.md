# Status Page / Incident Management

Category: Developer Tools

Keywords: status, incident, outage, uptime, downtime, statuspage, monitoring, sla, maintenance, sev1, postmortem

## Styles

Primary (combine them):
- Data-Dense Dashboard: `uipro-data-dense-dashboard` — [specification](../uipro-data-dense-dashboard/references/style.md)
- Real-Time Monitoring: `uipro-real-time-monitoring` — [specification](../uipro-real-time-monitoring/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)

## Palette

Focus: Status green + incident red + maintenance amber + neutral dark

| Token | Color |
|---|---|
| background | #F0FDF4 |
| foreground | #14532D |
| card | #FFFFFF |
| card-foreground | #14532D |
| muted | #E8F0F1 |
| muted-foreground | #475569 |
| border | #BBF7D0 |
| primary | #16A34A |
| primary-foreground | #000000 |
| secondary | #22C55E |
| secondary-foreground | #0F172A |
| accent | #DC2626 |
| accent-foreground | #FFFFFF |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #16A34A |

Notes: Operational green + incident red + maintenance amber

## Layout

Landing page pattern: Timeline + Severity Indicators

Dashboard style: Real-Time Monitoring + Timeline

## Reasoning

- Recommended pattern: Real-Time / Operations Landing
- Color mood: Status green + incident red + maintenance amber + neutral dark
- Typography mood: Functional + Status typography
- Key effects: Status matrix + incident timeline transitions
- Decision rules: {"must_have":["constraint:service-status-matrix","constraint:incident-timeline","constraint:severity-badges","constraint:maintenance-schedule","constraint:uptime-history"],"if_trust_needed":["constraint:prioritize-clarity"],"if_dashboard":["constraint:red-alert-colors"]}
- Anti-patterns: Slow dashboards + decorative charts + hidden error states
- Severity: HIGH
- Reasoning: operators need instant state recognition and a reliable incident chronology

## Key considerations

Service status matrix. Incident timeline. Severity badges. Maintenance schedule. SLA uptime history. Email/SMS subscribe.
