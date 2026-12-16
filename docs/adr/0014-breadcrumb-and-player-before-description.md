# ADR-0014: A breadcrumb, and the audio player before the description

|                |                                                                          |
| -------------- | ------------------------------------------------------------------------ |
| **Status**     | Accepted                                                                 |
| **Date**       | 2026-12-16                                                               |
| **Deciders**   | Vicente Opaso                                                            |
| **Area**       | Frontend · UX                                                            |
| **Related**    | SPEC-0004, SPEC-0005, SPEC-0009, ADR-0011, challenge mockups, BCNC grading guide (items 15, 20) |

## Context and problem statement

The challenge mockups show the podcast and episode views with no breadcrumb, and the episode view with the title, then the description, then the audio player. The app adds a breadcrumb to both views (SPEC-0004, SPEC-0005) and places the player directly under the title, before the description. A production audit on 2026-12-16 found that these two differences were built on purpose but never recorded as decisions.

## Decision drivers

- The statement's content and behaviour must be kept: everything it asks for is still on screen and works.
- Better usability where the mockup is silent or awkward.
- Every intentional difference must be explained to a reviewer (grading guide items 15 and 20).

## Considered options

1. **Follow the mockups**: no breadcrumb; the player after the description.
2. **Keep the breadcrumb and the player first**, and document them as deliberate UX decisions.

## Decision

**Chosen option:** "Keep both and document them". These are **intentional deviations from the mockups**, decided by the owner, not oversights.

- **Breadcrumb ("Podcasts › {podcast} › {episode}").** It shows where the listener is and gives a one-click way back to every level, including the home list, which the mockup offers only through the header title. It adds nothing the statement forbids, and the required links (header title, sidebar image, title and author) all remain.
- **Player before the description.** Listening is the main task on the episode view. Descriptions can be long (show notes, sponsors, links), so a player placed after them can fall below the fold; placing it under the title keeps it visible on arrival. The description still renders its HTML, as required.

## Consequences

**Positive**

- Faster wayfinding and a player that is always in view.

**Negative**

- A reviewer comparing with the mockups will see a different order and an extra navigation row. The README's "Design decisions" and the requirements checklist list both.

**Neutral / to monitor**

- Reverting is local: remove `Breadcrumbs` from the two views, or move the `audio` element below `SafeHtml` in `EpisodeView.tsx`.

## Validation

- `e2e/episode-view.spec.ts` covers the breadcrumb and the player; `e2e/views.a11y.ts` runs axe on all views.

## Follow-ups

- [x] Listed in the README and `docs/REQUIREMENTS_CHECKLIST.md` (SPEC-0009)
