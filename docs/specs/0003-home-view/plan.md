# Plan: SPEC-0003 Home view with filter and counter

| Field  | Value                                                  |
| ------ | ------------------------------------------------------ |
| Spec   | [spec.md](./spec.md)                                   |
| ADR    | [ADR-0011](../../adr/0011-minimalist-visual-design-language.md) |
| Status | implemented                                                  |

## 1. Approach

Presentational components in `app/components` (UI layer, domain imports only); the route container `HomeView` owns the filter state and composes them. Styling is CSS Modules plus tokens. No new dependencies, no architecture change.

## 2. Constitution check

| Invariant group           | Complies? | Notes                                                        |
| ------------------------- | --------- | ------------------------------------------------------------ |
| Governance (01–03, 16–18) | Yes       | Spec and ADR first; docs updated in the same PR              |
| Architecture (04–07)      | Yes       | UI stays free of I/O; hand-written CSS per ADR-0005          |
| Security (08–10, 19)      | Yes       | No HTML injection; data already schema-validated             |
| Quality (12–14)           | Yes       | Component, e2e and axe tests per requirement                 |

## 3. Design

- **Tokens (`styles/tokens.css`):** neutral palette, one accent, system font stack, type scale, spacing, radii, soft shadow, motion durations.
- **`Header`:** wordmark link, hairline divider, token styling.
- **`PodcastCard`:** `{ podcast }` props; one `<a>` (Next `Link`) wrapping artwork, title and author.
- **`FilterBar`:** `{ value, count, onChange }`; labelled search input and counter.
- **`HomeView`:** `useState` for the filter text, `filterPodcasts` over the catalog, grid or empty state.
- **Layout:** CSS Grid `repeat(auto-fill, minmax(…, 1fr))`, gaps from the spacing scale.

## 4. Testing strategy

- Component tests: card link and content, filter bar input and counter, home filtering, empty state, counter value.
- E2E: typing filters and updates the counter; clicking a card navigates without reload; 375px has no horizontal scroll.
- axe on the home view; screenshots at desktop and narrow width reviewed against ADR-0011.

## 5. Rollout and rollback

Revert the merge commit. No data or config changes.
