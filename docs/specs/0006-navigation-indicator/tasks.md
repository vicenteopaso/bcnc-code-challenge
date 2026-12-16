# Tasks: SPEC-0006 Navigation indicator

- [x] T-01 Store, hook, `NavLink`, `NavigationIndicator` with tests _(REQ-0006-01 to -05)_
  - Done when: unit and component tests pass
- [x] T-02 Swap links to `NavLink`, lint rule, header slot and layout wiring _(REQ-0006-06, -07)_
  - Done when: lint proof shows `next/link` fails outside `NavLink`
- [x] T-03 E2E with a delayed navigation, axe, screenshots _(AC-0006-03, -05)_
  - Done when: `pnpm test:e2e` and `pnpm test:a11y` pass
- [x] T-04 Docs, component docs, SPEC-0001 matrix, **README status table**, changelog, version 0.7.0
  - Done when: `check-sdd-refs`, `check-doc-links` and `check-version-sync` pass
- [x] T-05 `pnpm verify`; set spec status to `implemented`
