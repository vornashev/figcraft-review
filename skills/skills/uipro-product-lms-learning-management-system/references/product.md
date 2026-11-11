# LMS (Learning Management System)

Category: Education

Keywords: lms, course-management, learning-management, canvas, moodle, blackboard, enrollment, gradebook, syllabus, assignment-submit

## Styles

Primary (combine them):
- Flat Design: `uipro-flat-design` — [specification](../uipro-flat-design/references/style.md)
- Accessible & Ethical: `uipro-accessible-and-ethical` — [specification](../uipro-accessible-and-ethical/references/style.md)

Secondary (alternatives):
- Minimalism & Swiss Style: `uipro-minimalism-and-swiss-style` — [specification](../uipro-minimalism-and-swiss-style/references/style.md)
- Vibrant & Block-based: `uipro-vibrant-and-block-based` — [specification](../uipro-vibrant-and-block-based/references/style.md)

## Palette

Focus: Calm blue + course category colors + grade green + alert red

| Token | Color |
|---|---|
| background | #F0FDFA |
| foreground | #134E4A |
| card | #FFFFFF |
| card-foreground | #134E4A |
| muted | #E8F1F4 |
| muted-foreground | #475569 |
| border | #5EEAD4 |
| primary | #0D9488 |
| primary-foreground | #000000 |
| secondary | #2DD4BF |
| secondary-foreground | #0F172A |
| accent | #D97706 |
| accent-foreground | #000000 |
| destructive | #DC2626 |
| destructive-foreground | #FFFFFF |
| ring | #0D9488 |

Notes: Education teal + course amber + grade green

## Layout

Landing page pattern: Dashboard + Course Grid

Dashboard style: Education Analytics Dashboard

## Reasoning

- Recommended pattern: Feature-Rich Showcase
- Color mood: Calm blue + course category colors + grade green + alert red
- Typography mood: Readable + Instructional typography
- Key effects: Course progress + calendar reminders
- Decision rules: {"must_have":["constraint:course-grid","constraint:assignment-deadlines","constraint:gradebook","constraint:discussion-forums","constraint:calendar-integration"],"if_content_focused":["constraint:prioritize-clarity"],"if_mobile":["constraint:optimize-touch-targets"]}
- Anti-patterns: Hidden assignments + poor mobile + cluttered navigation
- Severity: HIGH
- Reasoning: learning systems must stay structured, legible, and reminder-driven across devices

## Key considerations

Dashboard with enrolled courses. Assignment deadlines. Gradebook view. Discussion forums. File upload. Calendar integration. Mobile offline sync.
