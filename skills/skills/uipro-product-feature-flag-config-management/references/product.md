# Feature Flag / Config Management

Category: Developer Tools

Keywords: feature-flag, config, launchdarkly, feature-toggle, experiment, rollout, kill-switch, a-b-test-config, percentage-rollout

## Styles

Primary (combine them):
- Dark Mode (OLED): `uipro-dark-mode-oled` — [specification](../uipro-dark-mode-oled/references/style.md)
- Data-Dense Dashboard: `uipro-data-dense-dashboard` — [specification](../uipro-data-dense-dashboard/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

## Palette

Focus: Dark bg + enabled green + disabled grey + experimental amber + kill-switch red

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

Notes: Enabled green + disabled grey + experimental amber

Primary is a surface tone here (1.13:1 against the background); use Accent for buttons, links, focus and chart highlights.

## Layout

Landing page pattern: Feature List + Toggle Panel

Dashboard style: N/A - Config focused

## Reasoning

- Recommended pattern: Product Demo + Features
- Color mood: Dark bg + enabled green + disabled grey + experimental amber + kill-switch red
- Typography mood: Functional + Technical typography
- Key effects: Toggle state transitions + rollout sliders
- Decision rules: {"must_have":["constraint:feature-toggle-list","constraint:rollout-slider","constraint:environment-switcher","constraint:targeting-rules","constraint:kill-switch"],"if_dashboard":["constraint:virtualize-lists"],"if_trust_needed":["constraint:prioritize-clarity"]}
- Anti-patterns: Decorative visuals + ambiguous toggle states + slow performance
- Severity: HIGH
- Reasoning: config tools need dense state visibility and unambiguous rollout control

## Key considerations

Feature list with on/off toggles. Percentage rollout slider. Environment selector (prod/staging). User targeting rules. Kill switch. Audit log.
