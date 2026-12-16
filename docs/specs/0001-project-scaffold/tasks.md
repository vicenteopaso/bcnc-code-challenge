# Tasks: SPEC-0001 Project scaffold

Legend: `[P]` can run in parallel with its neighbours.

## Setup

- [x] T-01 Next.js, React, strict TypeScript, pnpm _(REQ-0001-01, REQ-0001-02)_
  - Done when: `pnpm dev` and `pnpm build && pnpm start` serve `/`, and `pnpm typecheck` is clean
- [x] T-02 ESLint flat config, Prettier, lint-staged _(REQ-0001-03, REQ-0001-04)_
  - Done when: `pnpm lint` has zero warnings and a deliberate `console.log` fails it

## Core

- [x] T-03 Layout, placeholder page, tokens, `lib/error-logging.ts` _(REQ-0001-09)_
  - Tests: unit for `logError` and `logWarning`; component test for the page
  - Done when: `pnpm test` passes
- [x] T-04 Vitest config and coverage thresholds _(REQ-0001-05)_
  - Done when: `pnpm coverage` passes and fails below a threshold
- [x] T-05 Playwright e2e and axe _(REQ-0001-06, REQ-0001-07)_
  - Done when: `pnpm test:e2e` and `pnpm test:a11y` pass with a clean console

## Verification and close

- [x] T-06 `pnpm verify` _(REQ-0001-08)_
- [x] T-07 Docs, `sdd.yaml` layers, README, CHANGELOG _(REQ-0001-10)_
  - Done when: `node scripts/check-sdd-refs.mjs && node scripts/check-doc-links.mjs` pass
- [x] T-08 Set spec status to `implemented` and update the specs index
