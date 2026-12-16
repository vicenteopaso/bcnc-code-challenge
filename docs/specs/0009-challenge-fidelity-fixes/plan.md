# Plan: SPEC-0009 challenge fidelity fixes

| Field  | Value                                                                          |
| ------ | ------------------------------------------------------------------------------ |
| Spec   | [spec.md](./spec.md)                                                           |
| ADR    | [ADR-0014](../../adr/0014-breadcrumb-and-player-before-description.md)         |
| Status | implemented                                                                    |

## 1. Approach

Small, independent changes in the existing layers, then the documentation.

## 2. Constitution check

| Invariant group           | Complies? | Notes                                                         |
| ------------------------- | --------- | ------------------------------------------------------------- |
| Governance (01–03, 16–18) | Yes       | Spec and ADR; deviations listed in the checklist              |
| Architecture (04–07)      | Yes       | Text helper and key rules in `lib` (pure); pruning in `lib/infra`; the hook in `app/hooks` |
| Security (08–10, 19)      | Yes       | Sanitizer allow-list unchanged; the helper runs before it     |
| Quality (12–14)           | Yes       | Unit, component, e2e and axe tests                            |

## 3. Design

- `app/components/PodcastSidebar.tsx`: the author moves inside the `NavLink` when there is an `href`.
- `app/components/PodcastCard.tsx`: "Author:" prefix.
- `app/components/FilterBar.tsx` and its CSS: badge plus a visually hidden noun; new token `--color-on-accent`.
- `lib/text.ts`: `paragraphsFromLineBreaks`, called first in `lib/sanitize-html.ts`; `overflow-wrap: anywhere` on the episode description.
- `lib/cache-policy.ts`: cache keys and `isCurrentCacheKey`; `lib/infra/storage-cache.ts`: `pruneCacheEntries`; `app/hooks/use-podcasts.ts`: `usePruneStaleCache`, called by `CatalogProvider`.

## 4. Testing strategy

Unit tests for the helpers and the pruning; component tests for the sidebar, card and filter bar; `e2e/challenge-fidelity.spec.ts` for AC-0009-01 to -05 against the fixture server (lookup `5002` is now a plain-text description with paragraphs and a long address).
