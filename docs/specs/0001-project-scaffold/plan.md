# Plan: SPEC-0001 Project scaffold

| Field  | Value                                         |
| ------ | --------------------------------------------- |
| Spec   | [spec.md](./spec.md)                          |
| ADR    | ADR-0004 to ADR-0009 (all Accepted)           |
| Status | implemented                                      |

## 1. Approach

Add a Next.js App Router app at the repository root with pnpm, then layer the gates the ADRs require: ESLint (flat config, zero warnings, boundary rules), Prettier with lint-staged, Vitest with coverage thresholds, and Playwright for e2e and axe. Keep application code to a placeholder page and the logging helper so that tooling, not features, is what this step proves.

## 2. Constitution check

| Invariant group           | Complies? | Notes                                                                 |
| ------------------------- | --------- | --------------------------------------------------------------------- |
| Governance (01–03, 16–18) | Yes       | Spec first; docs updated in the same PR; work on a branch and PR      |
| Architecture (04–07)      | Yes       | Layers redefined in `sdd.yaml` and enforced by lint                   |
| Security (08–10, 19)      | Yes       | No secrets; `no-console` and `react/no-danger` enforced               |
| Quality (12–14)           | Yes       | No gate weakened; thresholds per ADR-0008                             |

## 3. Design

- **Layers** (`sdd.yaml` updated): `ui` = `app/components` (may import `domain`), `domain` = `lib` (pure, no React), `infra` = `lib/infra` (iTunes client and storage cache, from step 3). The `api` layer is removed: there is no backend.
- **Files:** `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `styles/tokens.css`, `lib/error-logging.ts`, `eslint.config.mjs`, `prettier.config.mjs`, `vitest.config.ts`, `vitest.setup.ts`, `playwright.config.ts`, `e2e/*.spec.ts`, `tsconfig.json`, `next.config.mjs`.
- **Scripts:** `dev`, `build`, `start`, `lint`, `typecheck`, `format`, `test`, `coverage`, `test:e2e`, `test:a11y`, `verify`.
- **Dependencies** (justified in the PR): `next`, `react`, `react-dom`; dev: TypeScript and type packages, `eslint`, `eslint-config-next`, `prettier`, `lint-staged`, `vitest`, `@vitest/coverage-v8`, `jsdom`, Testing Library, `@vitejs/plugin-react`, `@playwright/test`, `@axe-core/playwright`.

## 4. Testing strategy

| Requirement | Unit | Component | E2E | A11y |
| ----------- | ---- | --------- | --- | ---- |
| REQ-0001-01 |      |           | x   |      |
| REQ-0001-03 |      |           |     |      |
| REQ-0001-05 | x    | x         |     |      |
| REQ-0001-06 |      |           | x   |      |
| REQ-0001-07 |      |           |     | x    |
| REQ-0001-09 | x    |           |     |      |

REQ-0001-03 (lint rules) is verified by a deliberate violation during development and the zero-warning run; it is not a committed failing test.

## 5. Risks and mitigations

| Risk                                                  | Likelihood | Impact | Mitigation                                                          |
| ----------------------------------------------------- | ---------- | ------ | ------------------------------------------------------------------- |
| Coverage thresholds fail on a near-empty codebase     | Medium     | Low    | Real tests for the helper and page; thresholds unchanged           |
| `check-version-sync` fails on the tag                 | Low        | Low    | `package.json` and CHANGELOG set to 0.2.0 before merge             |
| Next major version differs from the template's assumptions | Low   | Medium | Pin through the lockfile; report versions in the PR                |

## 6. Rollout and rollback

Merge with a merge commit (ADR-0007). Revert the merge commit to roll back. The tag `v0.2.0` is pushed only on explicit approval.

## 7. Documentation to update

- [x] ADR statuses and index
- [x] `sdd.yaml` layers; `docs/ARCHITECTURE.md`; `docs/ERROR_HANDLING.md`; `docs/TESTING.md`
- [x] `README.md` run modes; `CHANGELOG.md`
- [ ] `.env.example` and `docs/CONFIGURATION.md`: no new variables
