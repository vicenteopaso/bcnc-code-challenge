# Tasks: SPEC-0002 Data layer, one-day cache and routing skeleton

- [ ] T-01 Domain: schemas, mappers, filter, format, cache policy _(REQ-0002-01, -04, -07)_
  - Done when: unit tests pass, including malformed input
- [ ] T-02 Infra: iTunes client and storage cache _(REQ-0002-02, -03)_
  - Done when: tests with injected `fetch` and `Storage` pass
- [ ] T-03 Hooks and catalog provider _(REQ-0002-05, -06)_
  - Done when: hook and context tests pass; lint has no rule disables
- [ ] T-04 Routes, fixture server, e2e _(REQ-0002-08, -09)_
  - Done when: `pnpm test:e2e` and `pnpm test:a11y` pass on all three routes
- [ ] T-05 Docs, `sdd.yaml`, config, changelog
  - Done when: `check-sdd-refs`, `check-doc-links` and the schema check pass
- [ ] T-06 `pnpm verify`; set spec status to `implemented`
