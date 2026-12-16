# Plan: SPEC-0005 Episode view with sanitized description and audio player

| Field  | Value                                                         |
| ------ | ------------------------------------------------------------- |
| Spec   | [spec.md](./spec.md)                                          |
| ADR    | [ADR-0009](../../adr/0009-sanitize-episode-html-in-one-helper.md) (no new ADR) |
| Status | implemented                                                         |

## 1. Approach

The sanitizer is a pure function in `lib/` (domain); `SafeHtml` and the view are UI and route code. `EpisodeView` reuses `PodcastSidebar` and `Breadcrumbs`. New dependency `sanitize-html` and dev types, approved in ADR-0009.

## 2. Constitution check

| Invariant group           | Complies? | Notes                                                              |
| ------------------------- | --------- | ------------------------------------------------------------------ |
| Governance (01–03, 16–18) | Yes       | Spec first; dependency approved in ADR-0009; docs updated          |
| Architecture (04–07)      | Yes       | One raw-HTML component; domain stays pure                          |
| Security (08–10, 19)      | Yes       | Allow-list sanitizer, hostile-input tests, lint rule kept          |
| Quality (12–14)           | Yes       | Unit, component, e2e and axe tests                                 |

## 3. Design

- **Domain:** `lib/sanitize-html.ts` (`sanitizeHtml`, allow-list and link transform).
- **UI:** `SafeHtml` (`html`), the only `react/no-danger` exception with a justification comment linking ADR-0009.
- **Route container:** `EpisodeView` finds the episode, builds the sidebar data as the podcast view does, and renders breadcrumb, title, meta, audio, description or the not-found state.
- **Audio:** `<audio controls preload="metadata" src>` with `onError` logging.
- **Layout:** same grid as the podcast view; description max width in `ch`.

## 4. Testing strategy

Sanitizer table tests; `SafeHtml` and `EpisodeView` component tests; a lint proof that `react/no-danger` fails outside `SafeHtml`; e2e with a hostile fixture episode; axe; screenshots at 1280px and 375px.

## 5. Rollout and rollback

Revert the merge commit; no data or config changes.
