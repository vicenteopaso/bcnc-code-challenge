# SPEC-0002: Data layer, one-day cache and routing skeleton

| Field   | Value                                                                 |
| ------- | --------------------------------------------------------------------- |
| Status  | implemented                                                              |
| Tier    | 2                                                                     |
| Owner   | @vicenteopaso                                                         |
| Created | 2026-12-16                                                            |
| Related | ADR-0004, ADR-0010, SPEC-0001, step v0.3.0                            |

## 1. Problem

The app has no data. Steps 4–6 need typed, validated podcast data, a client cache that requests Apple again only after more than one day, shared state for the podcast sidebar, and the three routes, so the views can be built on a tested foundation.

## 2. Goals and non-goals

**Goals**

- Validated API access, a one-day browser cache, custom hooks, Context state, and the three clean-URL routes showing unstyled real data.
- Deterministic end-to-end tests, including the cache rule.

**Non-goals**

- The designed views, the filter input, the audio player, the HTML description rendering, and the navigation indicator (steps 4–7).
- A CORS proxy: both endpoints send `access-control-allow-origin: *` ([ADR-0010](../../adr/0010-two-tier-cache-and-hooks-layer.md)).

## 3. User stories

| ID    | Priority | Story                                                                                       |
| ----- | -------- | ------------------------------------------------------------------------------------------- |
| US-01 | P1       | As a listener, I want the podcast list on first load so that I see content without waiting. |
| US-02 | P1       | As a listener, I want repeat visits not to re-download data within a day.                   |
| US-03 | P1       | As a developer, I want validated, typed data so views never handle malformed API responses. |

## 4. Requirements

- REQ-0002-01: API responses MUST be validated with zod at the boundary; invalid data MUST be logged through `logError` and never reach the UI.
- REQ-0002-02: `lib/infra/itunes-client.ts` MUST fetch the top-100 list and a podcast's detail (up to 200 episodes) directly from `itunes.apple.com`, and MUST reject a podcast id that is not all digits.
- REQ-0002-03: `lib/infra/storage-cache.ts` MUST store `{ fetchedAt, data }` in `localStorage`, validate entries on read, discard corrupt ones, and do nothing on the server or when storage is unavailable.
- REQ-0002-04: A cache entry MUST count as fresh while its age is at most one day, and stale otherwise, including when `fetchedAt` is in the future.
- REQ-0002-05: `useCachedResource` MUST use a fresh entry without requesting; otherwise seed from `initialData`, or load from the browser when there is none.
- REQ-0002-06: A catalog provider in the root layout MUST expose the podcast list through Context, and `useCatalog` MUST throw outside the provider.
- REQ-0002-07: Pure helpers MUST provide `filterPodcasts` (title and author, case- and accent-insensitive), `formatDuration` (`m:ss`, `h:mm:ss`) and `formatDate` (`d/m/yyyy`, UTC).
- REQ-0002-08: The routes `/`, `/podcast/{id}` and `/podcast/{id}/episode/{id}` MUST render server-side with real data; an invalid podcast id MUST return the not-found page.
- REQ-0002-09: Navigating between the three routes MUST NOT reload the document.

## 5. Acceptance criteria

- AC-0002-01 (REQ-0002-01): Given a response missing required fields, when it is parsed, then an error is thrown and `logError` records it.
- AC-0002-02 (REQ-0002-04): Given an entry 24 h old, then it is fresh; given 24 h and 1 ms, then it is stale.
- AC-0002-03 (REQ-0002-05): Given a fresh entry, when the hook mounts, then `load` is not called.
- AC-0002-04 (REQ-0002-08): Given `/podcast/abc`, then the response is the not-found page.
- AC-0002-05 (REQ-0002-09): Given `/`, when I follow a podcast and an episode link, then a marker set on `window` before navigation survives.
- AC-0002-06 (REQ-0002-05): Given the server fetch fails, when I open `/podcast/{id}`, reload, then advance the clock past one day and reload again, then the browser requests Apple once, then not again, then once more.

## 6. Cross-cutting concerns

- **Accessibility:** lists use `ul`, links have text, one `h1` per view; axe runs on all three routes.
- **Security:** podcast id validated against `^\d+$` before it is placed in a URL; responses validated by schema; localStorage entries validated on read; no raw HTML is rendered in this step (ADR-0009 comes with the episode view); no secrets; the one new variable is not secret.
- **Privacy:** only podcast ids leave the browser (`sdd.yaml` external services); localStorage holds public catalog data.
- **Performance:** N/A: no budgets after ADR-0008; the cache is the optimisation.
- **Error states:** failures are logged through `logError`; the UI shows nothing extra (errors are console-only per the challenge).
- **i18n / localization:** N/A.
- **SEO:** N/A.

## 7. Open questions

None. Decided: two-tier cache, a `state` layer for hooks and providers, 200-episode limit with `trackCount` as the count, a fixture server for e2e.

## 8. Matrix updates

Changes to the [SPEC-0001 coverage matrix](../0001-project-scaffold/spec.md):

| Requirement                      | Now                                                         |
| -------------------------------- | ----------------------------------------------------------- |
| allorigins proxy for CORS        | Not needed: iTunes sends CORS headers (ADR-0010)            |
| Client cache, one day            | **This step** (REQ-0002-03 to -05)                          |
| SPA: no document reload          | **This step** (REQ-0002-09); every later step keeps the test |
| Custom hooks, Context API        | **This step** (REQ-0002-05, -06); hooks continue in 4–7     |
| Three routes with clean URLs     | Skeleton **this step**; designed views in 4–6               |

## 9. References

- Challenge statement, "Vista principal", "Detalle de un podcast", "Recursos"
- BCNC grading guide, items 11, 14, 18
