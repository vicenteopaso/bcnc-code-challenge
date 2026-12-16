# ADR-0012: A progress bar for navigation, not a top-right indicator

|                |                                                                        |
| -------------- | ---------------------------------------------------------------------- |
| **Status**     | Accepted; placement amended by ADR-0013                                |
| **Date**       | 2026-12-16                                                             |
| **Deciders**   | Vicente Opaso                                                          |
| **Area**       | Frontend · UX                                                          |
| **Related**    | SPEC-0006, ADR-0011, challenge statement ("Cabecera"), BCNC grading guide (item 17) |

## Context and problem statement

The challenge's "Cabecera" section says that, every time a client-side navigation starts, a visual indicator must appear in the **upper right corner of the page** ("en la esquina superior derecha de la página") and disappear when the transition to the new view ends. The owner prefers a different presentation and decided, knowingly, to depart from that wording.

## Decision drivers

- The owner's explicit decision takes precedence over the challenge's wording on presentation.
- The behaviour the challenge asks for (the user sees that a navigation is in progress) must be kept.
- The visual language is minimalist ([ADR-0011](./0011-minimalist-visual-design-language.md)).

## Considered options

1. **A small spinner in the header's top-right corner** (the challenge's wording).
2. **A thin progress bar across the full width**, shown while a navigation is pending.

## Decision

**Chosen option:** "Thin progress bar". This is an **intentional deviation from the challenge text**, taken by the owner, not an oversight.

> **Amended by [ADR-0013](./0013-violet-accent-sticky-header-and-squarer-controls.md):** the bar first ran along the top edge of the page. It is now the sticky header's bottom divider: a 1px line while idle that thickens to 3px with a sweeping accent segment while a navigation is pending, so it is visible at any scroll position. The reasons below still hold.

Reasons recorded for the decision:

- A full-width bar is a familiar convention for page transitions and is easy to notice in peripheral vision; a 16 px corner spinner is easy to miss.
- It does not depend on the header's contents or the viewport width, so it works the same on narrow screens.
- It is quieter and fits the minimalist language: no extra icon in the header.

What stays the same: the indicator belongs to the header, appears when a navigation starts, disappears when it ends, and is announced to assistive technology.

## Consequences

**Positive**

- A clearer cue and a simpler header.

**Negative**

- A reviewer checking the challenge text literally will not find a top-right indicator. The README (step 8) states this as a deliberate decision, with this ADR as the reference.

**Neutral / to monitor**

- If the deviation is judged wrong, switching to a corner spinner only changes the `NavigationIndicator` presentation; the store, hook and `NavLink` stay.

## Validation

- An end-to-end test delays a navigation and checks the bar appears and then disappears.
- axe checks and a manual contrast check (≥ 3:1 for the bar).

## Follow-ups

- [x] (step 8) README "design decisions" explains the deviation
