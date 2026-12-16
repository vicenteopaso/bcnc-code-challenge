# ADR-0005: Hand-written CSS with custom properties instead of Tailwind

|                |                                                                     |
| -------------- | ------------------------------------------------------------------- |
| **Status**     | Accepted                                                            |
| **Date**       | 2026-12-16                                                          |
| **Deciders**   | Vicente Opaso                                                       |
| **Area**       | Frontend styling                                                    |
| **Related**    | BCNC grading guide (CSS from scratch, CSS variables a plus), ADR-0008 |

## Context and problem statement

The template defaults to Tailwind CSS mapped onto CSS custom properties. The grading guide asks for responsive CSS written by hand, with no UI component libraries, and rewards CSS variables. A utility framework would hide exactly the skill being graded.

## Decision drivers

- Grading: hand-written, responsive CSS; components built from scratch.
- Keep the template's design-token idea (one source of names and values).
- No runtime cost and no extra build tooling.

## Considered options

1. **CSS Modules plus a global tokens file of CSS custom properties.**
2. **Tailwind CSS** (template default).
3. **CSS-in-JS** (styled-components or similar).

## Decision

**Chosen option:** "CSS Modules plus CSS custom properties", because it is hand-written CSS, is built into Next.js, scopes class names per component, and keeps tokens in one place (`styles/tokens.css`).

- No Tailwind, no CSS-in-JS, no UI component libraries.
- One light theme that follows the challenge design. No dark theme (see ADR-0008).
- Layouts are responsive with flexbox, grid, and media queries, even though the challenge only requires desktop Chrome.

### Consequences

**Positive**

- Shows the CSS skill being graded; zero runtime cost; no extra dependency.

**Negative**

- More CSS to write and keep consistent than with utilities.

## Validation

- No Tailwind or CSS-in-JS dependency in `package.json`.
- Every colour, spacing, and font value in component CSS comes from a token.

## Pros and cons of the options

### Tailwind CSS

- Good: fast to write; consistent scale.
- Bad: not "CSS from scratch"; graders would see utility classes instead of CSS.

### CSS-in-JS

- Good: co-located styles.
- Bad: runtime cost; awkward with server components.

## Follow-ups

- [x] `sdd.yaml` `stack.styling` updated
- [x] `docs/DESIGN_SYSTEM.md` updated
