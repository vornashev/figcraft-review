# Telemedicine Platform

Category: Healthcare

Keywords: telemedicine, telehealth, virtual-visit, remote-consultation, video-doctor, remote-patient-monitoring, telehealth-app

## Styles

Primary (combine them):
- Neumorphism: `uipro-neumorphism` — [specification](../uipro-neumorphism/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Soft UI Evolution: `uipro-soft-ui-evolution` — [specification](../uipro-soft-ui-evolution/references/style.md)

## Palette

Focus: Calm medical blue + video green + waiting amber + trust white

| Token | Color |
|---|---|
| background | #F0FDFA |
| foreground | #134E4A |
| card | #FFFFFF |
| card-foreground | #134E4A |
| muted | #E8F1F6 |
| muted-foreground | #475569 |
| border | #CCFBF1 |
| primary | #0891B2 |
| primary-foreground | #000000 |
| secondary | #22D3EE |
| secondary-foreground | #0F172A |
| accent | #16A34A |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0891B2 |

Notes: Medical teal + video green + waiting amber

## Layout

Landing page pattern: Trust & Authority + Conversion
- Section Order: Hero (mission/credibility) > Proof (logos, certs, stats) > Solution overview > Clear CTA path
- Primary CTA Placement: Contact Sales / Get Quote (primary) + Nav
- Color Strategy: Navy/Grey corporate. Trust blue. Accent for CTA only.
- Recommended Effects: Logo carousel, stat counters, testimonial strip
- Conversion Optimization: Security badges. Case studies. Transparent pricing. Low-friction form. Provide pause/stop and stop the logo carousel on focus, hover, and reduced motion. Previous/next controls provide the keyboard equivalent; pause offscreen/hidden and render a static logo set under reduced motion.

Dashboard style: Healthcare Analytics

## Reasoning

- Recommended pattern: Trust & Authority + Conversion
- Color mood: Calm medical blue + video green + waiting amber + trust white
- Typography mood: Professional + Calm typography
- Key effects: Video-call state transitions + waiting-room ETA
- Decision rules: {"must_have":["constraint:video-call-ui","constraint:appointment-queue","constraint:symptom-intake","constraint:prescription-delivery","constraint:waiting-room-eta"],"if_trust_needed":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Low trust cues + confusing waiting state + tiny controls
- Severity: HIGH
- Reasoning: telemedicine must reduce anxiety, surface wait state, and keep control sizing forgiving

## Key considerations

Video call UI with screen share. Appointment queue. Symptom intake form. Prescription e-delivery. Waiting room with ETA. Post-visit summary. Insurance verification.
