# Plan: SPEC-0004 Podcast view with sidebar and episode list

| Field  | Value                                                 |
| ------ | ----------------------------------------------------- |
| Spec   | [spec.md](./spec.md)                                  |
| ADR    | [ADR-0011](../../adr/0011-minimalist-visual-design-language.md) (no new ADR) |
| Status | implemented                                                 |

## 1. Approach

Presentational `PodcastSidebar` and `EpisodeTable` in `app/components` (UI layer); `PodcastView` composes them with the catalog and the detail hook. The domain detail gains `title`, `author` and `image` so deep links work; the cache key moves to `v2`. No new dependencies, no architecture change.

## 2. Constitution check

| Invariant group           | Complies? | Notes                                                          |
| ------------------------- | --------- | -------------------------------------------------------------- |
| Governance (01–03, 16–18) | Yes       | Spec first; docs updated in the same PR                        |
| Architecture (04–07)      | Yes       | UI free of I/O; hand-written CSS                               |
| Security (08–10, 19)      | Yes       | Schema-validated data; no HTML rendering                       |
| Quality (12–14)           | Yes       | Component, e2e and axe tests per requirement                   |

## 3. Design

- **Domain:** `lookupPodcastSchema` reads `collectionName`, `artistName`, `artworkUrl600`; `PodcastDetail` gains `title`, `author`, `image`; `parsePodcastDetail` maps them.
- **State:** `usePodcastDetail` key `podcaster:podcast:<id>:v2`.
- **UI:** `PodcastSidebar` (`podcast`, optional `href`), `EpisodeTable` (`podcastId`, `episodes`).
- **Route container:** `PodcastView` picks the catalog podcast or the detail fallback, shows loading, empty and over-cap states.
- **Images:** `next/image` with `sizes`; `next.config.mjs` allows Apple's CDN only. The e2e server builds with `ITUNES_API_BASE_URL`, which adds the fixture host and allows local addresses for that build only.
- **Navigation:** `Breadcrumbs` (`items`) above the sidebar and table; reused by the episode view in step 6.
- **Layout:** CSS Grid, `18rem` sticky sidebar plus fluid column above a breakpoint token.

## 4. Testing strategy

Component tests for the sidebar, table and view states; mapper tests for the new fields; e2e for navigation and narrow layout; axe; screenshots at 1280px and 375px.

## 5. Rollout and rollback

Revert the merge commit. Old `v1` cache entries are simply ignored.
