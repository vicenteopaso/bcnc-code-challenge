# ADR-0013: Violet accent, a sticky header with a bottom progress bar, and squarer controls

|                |                                                                  |
| -------------- | ---------------------------------------------------------------- |
| **Status**     | Accepted                                                         |
| **Date**       | 2026-12-16                                                       |
| **Deciders**   | Vicente Opaso                                                    |
| **Area**       | Frontend · UX                                                    |
| **Related**    | SPEC-0008, ADR-0011 (amended), ADR-0012 (amended)                |

## Context and problem statement

Review of the running app found four design problems: the blue accent reads as a default, not a choice; the fully rounded filter input feels dated; the navigation bar scrolls away with the page and sits on the very top edge, so it is invisible exactly when the page is scrolled; and the bar is thin and faint.

## Decision drivers

- A distinctive, opinionated look within the minimalist language ([ADR-0011](./0011-minimalist-visual-design-language.md)).
- The navigation indicator must be visible at any scroll position ([ADR-0012](./0012-top-progress-bar-for-navigation.md)).
- WCAG 2.1 AA contrast stays intact.

## Decision

1. **Accent colour: electric violet `#5b35f2`** (contrast 6.5:1 on white, 6.0:1 on the grey surface), replacing blue `#0a5bd3`. The hover and pressed shade is `#4521d1`, and a soft tint `#efebff` is available for backgrounds. Violet is uncommon in default UI kits, so it reads as a deliberate choice while staying calm next to the neutral palette. The focus ring uses the same colour.
2. **Sticky, compact header.** The header stays at the top of the viewport while scrolling, with a translucent background and a light blur. Its height is a token (`--header-height`) used by the sticky podcast sidebar and by `scroll-padding-top`, so nothing hides under it.
3. **The progress bar becomes the header's bottom divider.** It is always present: a 1px hairline while idle, thickening to 3px with a tinted track and a sweeping accent segment while a navigation is pending, so it never pops in from nothing. This amends ADR-0012's placement: still a bar, now attached to a header that is always visible. A top-edge placement was rejected because the viewport edge is harder to notice.
4. **Squarer controls.** The filter input uses `--radius-sm` instead of the full pill, with a clearer focus ring.

## Consequences

**Positive**

- The loading cue is visible at every scroll position and more prominent.
- A more distinctive visual identity.

**Negative**

- The sticky header takes a small strip of the viewport; its compact height limits this.
- Any future hard-coded blue is wrong: only the role tokens may be used.

## Validation

- E2E: scroll, hold a navigation, and assert the bar is within the viewport.
- axe on all views; computed contrast recorded in the design system doc.

## Follow-ups

- [x] Update `docs/DESIGN_SYSTEM.md` and the component docs for the new values
