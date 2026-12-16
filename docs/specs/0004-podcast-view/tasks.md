# Tasks: SPEC-0004 Podcast view with sidebar and episode list

- [x] T-01 Domain: detail gains title, author, image; cache key `v2` _(REQ-0004-06)_
  - Done when: mapper and hook tests pass
- [x] T-02 `PodcastSidebar` and `EpisodeTable` with tests _(REQ-0004-01, -03)_
  - Done when: component tests pass; lint has no layer violations
- [x] T-03 `PodcastView` wiring, states, responsive layout _(REQ-0004-02, -04, -05, -07)_
  - Done when: view tests pass; screenshots at 1280px and 375px reviewed
- [x] T-04 E2E and a11y _(REQ-0004-08, AC-0004-05, -06)_
  - Done when: `pnpm test:e2e` and `pnpm test:a11y` pass
- [x] T-05 Docs, component docs, SPEC-0001 matrix, changelog, version 0.5.0
  - Done when: `check-sdd-refs`, `check-doc-links` and `check-version-sync` pass
- [x] T-06 `pnpm verify`; set spec status to `implemented`
