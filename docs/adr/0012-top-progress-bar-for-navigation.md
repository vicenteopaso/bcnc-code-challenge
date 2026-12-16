# ADR-0012: A top progress bar for navigation, not a top-right indicator

|                |                                                                        |
| -------------- | ---------------------------------------------------------------------- |
| **Status**     | Accepted                                                               |
| **Date**       | 2026-12-16                                                             |
| **Deciders**   | Vicente Opaso                                                          |
| **Area**       | Frontend · UX                                                          |
| **Related**    | SPEC-0006, ADR-0011, challenge statement ("Cabecera"), BCNC grading guide (item 17) |

## Context and problem statement

The challenge says that, while the app is navigating between views, a loading indicator must appear in the **upper right corner** of the header. The owner prefers a different presentation and decided, knowingly, to depart from that wording.

## Decision drivers

- The owner's explicit decision takes precedence over the challenge's wording on presentation.
- The behaviour the challenge asks for (the user sees that a navigation is in progress) must be kept.
- The visual language is minimalist ([ADR-0011](./0011-minimalist-visual-design-language.md)).

## Considered options

1. **A small spinner in the header's top-right corner** (the challenge's wording).
2. **A thin progress bar along the top edge of the page**, shown while a navigation is pending.

## Decision

**Chosen option:** "Thin top progress bar". This is an **intentional deviation from the challenge text**, taken by the owner, not an oversight.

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

- [ ] (step 8) README "design decisions" explains the deviation in step 8
