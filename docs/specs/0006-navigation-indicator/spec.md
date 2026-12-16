# SPEC-0006: Navigation indicator

| Field   | Value                                                   |
| ------- | ------------------------------------------------------- |
| Status  | implemented                                                   |
| Tier    | 2                                                       |
| Owner   | @vicenteopaso                                           |
| Created | 2026-12-16                                              |
| Related | ADR-0010, ADR-0011, ADR-0012, step v0.7.0               |

## 1. Problem

Each navigation re-renders the destination on the server, so there is a wait with no feedback. The challenge requires an indicator in the header while navigating between views.

## 2. Goals and non-goals

**Goals**

- Show a thin progress bar at the top of the page, owned by the header, while a link navigation is pending ([ADR-0012](../../adr/0012-top-progress-bar-for-navigation.md): an intentional deviation from the challenge's "upper right corner").
- Keep the layer contract: UI imports domain only; hooks and providers stay out of UI.

**Non-goals**

- Browser back and forward navigation (`useLinkStatus` only observes `<Link>` clicks).
- Data-loading states inside views (they have their own "Loading…" messages).
- Any delay before showing the indicator: it appears as soon as Next reports the navigation as pending. Prefetched routes skip the pending state, so quick navigations naturally show nothing.

## 3. User stories

| ID    | Priority | Story                                                                    |
| ----- | -------- | ------------------------------------------------------------------------ |
| US-01 | P1       | As a listener, I want to see that a navigation is in progress.           |
| US-02 | P1       | As a screen-reader user, I want to be told a page is loading.            |
| US-03 | P2       | As a user who prefers reduced motion, I want no animation.               |

## 4. Requirements

- REQ-0006-01: `lib/navigation-status.ts` MUST hold a count of pending navigations (`beginNavigation()` returns an idempotent `end` function), expose `subscribe`, `getSnapshot` (true while the count is above zero) and a server snapshot that is always false, and MUST NOT import React or Next.
- REQ-0006-02: `NavLink` MUST wrap `next/link`, and while its `useLinkStatus` reports pending it MUST count as one pending navigation; it MUST end the count when the status clears or the link unmounts.
- REQ-0006-03: `useNavigationPending` MUST return true while any navigation is pending, with no added delay.
- REQ-0006-04: `NavigationIndicator` MUST render a thin bar fixed to the top of the header with `data-active` reflecting the state, plus a `role="status"` region named "Navigation" whose text is "Loading page" only while active.
- REQ-0006-05: Under `prefers-reduced-motion` the bar MUST NOT animate; it MUST appear as a static bar.
- REQ-0006-06: Every internal link MUST use `NavLink`; `next/link` MUST be importable only from `NavLink`, enforced by lint.
- REQ-0006-07: The header title MUST still link to `/`.
- REQ-0006-08: Styling MUST use only tokens; the bar contrast against the background MUST be ≥ 3:1.

## 5. Acceptance criteria

- AC-0006-01 (REQ-0006-01): Given two overlapping navigations, then the snapshot stays true until both end; calling `end` twice counts once.
- AC-0006-02 (REQ-0006-02, -03): Given a `NavLink` whose status is pending, then the pending hook returns true; when it clears, false.
- AC-0006-03 (REQ-0006-04): Given a navigation delayed by the test, then the bar has `data-active="true"` and the status says "Loading page", and after the response both clear.
- AC-0006-04 (REQ-0006-06): Given an import of `next/link` outside `NavLink`, then `pnpm lint` fails.
- AC-0006-05 (REQ-0006-08): axe finds no violations on any view.

## 6. Cross-cutting concerns

- **Accessibility:** a `role="status"` live region announces "Loading page" while active; the bar itself is `aria-hidden`; no motion under `prefers-reduced-motion`.
- **Security:** no external input; no network; no storage.
- **Privacy:** no new data.
- **Performance:** a counter and one subscription; no timers; the bar is a CSS animation on `transform`.
- **Error states:** if a navigation fails, Next clears the pending state and so does the bar.
- **State:** the store is module-level but only mutated from client effects; the server snapshot is a constant false, so nothing is shared across requests (sdd.yaml prohibits shared mutable state across requests).
- **i18n / localization:** N/A. **SEO:** N/A.

## 7. Open questions

None. Decided: `useLinkStatus` plus a pure store; a top progress bar (ADR-0012, documented deviation); no show-delay.

## 8. Matrix updates

Changes to the [SPEC-0001 coverage matrix](../0001-project-scaffold/spec.md):

| Requirement                                                   | Now                                                                 |
| ------------------------------------------------------------- | ------------------------------------------------------------------- |
| Header: title links home; loading indicator top right during navigation | **This step**; indicator is a top progress bar by owner decision ([ADR-0012](../../adr/0012-top-progress-bar-for-navigation.md)) |

## 9. References

- Challenge statement, "Cabecera"
- Next.js `useLinkStatus` (bundled docs)
