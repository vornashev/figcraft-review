# RPA / Automation Dashboard

Category: AI/Chatbot

Keywords: rpa, robotic-process-automation, uipath, automation-anywhere, bot-orchestrator, process-discovery, attended-bot, unattended-bot

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Data-Dense Dashboard: `uipro-data-dense-dashboard` — [specification](../uipro-data-dense-dashboard/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Dark bg + running green + failed red + queued amber + completed blue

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
| accent | #16A34A |
| accent-foreground | #0F172A |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #FFFFFF |

Notes: Dark terminal + running green + failed red + queued amber

Primary is a surface tone here (1.13:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Bot Fleet Dashboard

Dashboard style: Real-Time Monitoring + Process Analytics

## Reasoning

- Recommended pattern: Real-Time / Operations Landing
- Color mood: Dark bg + running green + failed red + queued amber + completed blue
- Typography mood: Functional + Operational typography
- Key effects: Status matrix + alert transitions
- Decision rules: {"must_have":["constraint:bot-status-grid","constraint:queue-depth","constraint:process-flow","constraint:exception-alerts","constraint:roi-metrics"],"if_dashboard":["constraint:virtualize-lists"],"if_trust_needed":["constraint:red-alert-colors"]}
- Anti-patterns: Slow dashboards + decorative charts + hidden error states
- Severity: HIGH
- Reasoning: automation ops need dense state surfaces, failure visibility, and ROI proof

## Key considerations

Bot status grid (running/idle/failed). Queue depth. Process flow visualization. Exception handling alert. ROI metrics. Bot scheduling calendar. Audit trail.
