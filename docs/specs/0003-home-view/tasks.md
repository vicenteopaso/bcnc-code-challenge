# Tasks: SPEC-0003 Home view with filter and counter

- [ ] T-01 Tokens and header restyle _(REQ-0003-07)_
  - Done when: header test passes; contrast of every token pair is ≥ 4.5:1
- [ ] T-02 `PodcastCard` and `FilterBar` with tests _(REQ-0003-01, -02, -03, -06)_
  - Done when: component tests pass; lint has no layer violations
- [ ] T-03 `HomeView` wiring, empty state, responsive grid _(REQ-0003-02 to -05)_
  - Done when: home tests pass; screenshots at 1280px and 375px reviewed
- [ ] T-04 E2E and a11y _(REQ-0003-08, AC-0003-04 to -06)_
  - Done when: `pnpm test:e2e` and `pnpm test:a11y` pass
- [ ] T-05 Docs, `DESIGN_SYSTEM.md`, SPEC-0001 matrix, changelog, version 0.4.0
  - Done when: `check-sdd-refs`, `check-doc-links` and `check-version-sync` pass
- [ ] T-06 `pnpm verify`; set spec status to `implemented`
