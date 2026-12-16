# Plan: SPEC-0006 Navigation indicator

| Field  | Value                                                            |
| ------ | ---------------------------------------------------------------- |
| Spec   | [spec.md](./spec.md)                                             |
| ADR    | [ADR-0012](../../adr/0012-top-progress-bar-for-navigation.md)    |
| Status | implemented                                                            |

## 1. Approach

`useLinkStatus` only works inside a `<Link>`, but the indicator lives in the header. A pure store in `lib/` bridges them without breaking layer rules: UI `NavLink` reports into the store (UI may import domain), a state hook reads it, and the layout composes the hook with the presentational indicator and hands it to the header through a slot.

## 2. Constitution check

| Invariant group           | Complies? | Notes                                                                 |
| ------------------------- | --------- | --------------------------------------------------------------------- |
| Governance (01–03, 16–18) | Yes       | Spec and ADR first; docs updated in the same PR                       |
| Architecture (04–07)      | Yes       | Domain stays free of React and Next; UI imports domain only           |
| Security (08–10, 19)      | Yes       | No input, network or storage                                          |
| Quality (12–14)           | Yes       | Unit, component, e2e and axe tests; a lint rule keeps links on `NavLink` |

## 3. Design

- **Domain:** `lib/navigation-status.ts` (`beginNavigation`, `subscribe`, `getSnapshot`, `getServerSnapshot`).
- **State:** `app/hooks/use-navigation-pending.ts` (`useSyncExternalStore`).
- **UI:** `NavLink` (client; `useLinkStatus` reporter), `NavigationIndicator` (`active`), `Header` with an `indicator` slot.
- **Route:** `app/NavigationStatus.tsx` (client container) composed into the layout's `Header`.
- **Lint:** `next/link` restricted everywhere except `NavLink`.

## 4. Testing strategy

Store tests (counts, idempotent end, server snapshot, subscribers); hook and `NavLink` tests with `useLinkStatus` mocked; indicator and header tests; e2e with a delayed server render; axe; screenshots.

## 5. Rollout and rollback

Revert the merge commit; no data or config changes.
