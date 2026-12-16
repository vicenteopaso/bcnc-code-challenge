# ADR-0011: Minimalist visual design language, not the mockups

|                |                                                                          |
| -------------- | ------------------------------------------------------------------------ |
| **Status**     | Accepted; accent amended by ADR-0013; mockup details restored by SPEC-0009 |
| **Date**       | 2026-12-16                                                               |
| **Deciders**   | Vicente Opaso                                                            |
| **Area**       | Frontend · Design system                                                 |
| **Related**    | SPEC-0003, ADR-0005, BCNC grading guide (items 6, 15), challenge mockups |

## Context and problem statement

The challenge PDF includes mockups, and grading guide item 15 asks for fidelity to them. The owner wants a different result: a very minimal, simple, elegant and clean interface with an Apple-like sensibility, without copying Apple, and without using the mockups as visual inspiration. The functional requirements (what each view contains and does) stay as stated in the challenge.

## Decision drivers

- Owner's design direction takes precedence over the mockups' appearance.
- Requirements, content and behaviour from the challenge are unchanged.
- Accessibility floor (WCAG 2.1 AA) and the no-UI-library rule (ADR-0005).
- One token file as the single source of values.

## Considered options

1. **Follow the mockups** pixel by pixel.
2. **Own minimalist language** that keeps the mockups' information and behaviour but not their look.

## Decision

**Chosen option:** "Own minimalist language", because it is the owner's explicit direction.

Principles, expressed through `styles/tokens.css`:

- **Quiet surfaces.** White background, no card borders, no heavy shadows; hairline dividers only where they aid scanning.
- **Type does the work.** One system font stack (no font download), a clear size scale, light weights for large text, muted grey for secondary text, sentence case rather than uppercase.
- **One accent.** A single accent colour for links and focus; everything else is neutral. (Deep blue at first; electric violet since [ADR-0013](./0013-violet-accent-sticky-header-and-squarer-controls.md).)
- **Generous space.** A 4px-based spacing scale with large gaps between items; content width capped for readability.
- **Soft shapes.** Modest corner radius; artwork shown as rounded squares with a faint shadow.
- **Restrained motion.** Short transitions on hover and focus only, disabled under `prefers-reduced-motion`.
- **Not copied.** No Apple marks, icons, fonts by name or layouts; the stack is the generic `system-ui` family.

## Amendments

- [ADR-0013](./0013-violet-accent-sticky-header-and-squarer-controls.md) changed the accent to violet and made the header sticky.
- [SPEC-0009](../specs/0009-challenge-fidelity-fixes/spec.md) brought back two mockup details that cost nothing to the language: the "Author:" prefix on the home cards and the count shown as a badge.
- [ADR-0014](./0014-breadcrumb-and-player-before-description.md) records two layout differences from the mockups: the breadcrumb and the audio player before the description.

## Consequences

**Positive**

- A coherent look that the owner chose and that is easy to extend in steps 5–7.
- Light CSS: tokens plus small component stylesheets.

**Negative**

- Deviates from grading guide item 15 (fidelity to the mockups); a reviewer comparing against the PDF will see a different look. The README (step 8) states this as a deliberate decision.

**Neutral / to monitor**

- Dark mode is out of scope; tokens are structured so it could be added later.

## Validation

- Browser screenshots at desktop and narrow width reviewed against these principles.
- axe checks and a manual contrast check of every text/background pair in the token file.

## Follow-ups

- [x] README "design decisions" section in step 8 explains the deviation
