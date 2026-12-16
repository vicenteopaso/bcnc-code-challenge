# Tasks: SPEC-0005 Episode view with sanitized description and audio player

- [x] T-01 Add `sanitize-html`; `sanitizeHtml` and `SafeHtml` with tests _(REQ-0005-05, -06)_
  - Done when: hostile-input tests pass; lint proof shows `react/no-danger` fails elsewhere
- [x] T-02 `EpisodeView`: breadcrumb, sidebar, title, meta, audio, not-found _(REQ-0005-01 to -04, -07)_
  - Done when: view tests pass
- [x] T-03 Responsive layout _(REQ-0005-08, -10)_
  - Done when: screenshots at 1280px and 375px reviewed
- [x] T-04 E2E with a hostile fixture, axe _(REQ-0005-09, AC-0005-03 to -07)_
  - Done when: `pnpm test:e2e` and `pnpm test:a11y` pass
- [x] T-05 Docs, component docs, `sdd.yaml` external services, SPEC-0001 matrix, **README status table**, changelog, version 0.6.0
  - Done when: `check-sdd-refs`, `check-doc-links` and `check-version-sync` pass
- [x] T-06 `pnpm verify`; set spec status to `implemented`; tick the ADR-0009 follow-up
