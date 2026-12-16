# SPEC-0001: Project scaffold

| Field   | Value                                                                  |
| ------- | ---------------------------------------------------------------------- |
| Status  | implemented                                                               |
| Tier    | 2                                                                      |
| Owner   | @vicenteopaso                                                          |
| Created | 2026-12-16                                                             |
| Related | ADR-0004, ADR-0005, ADR-0006, ADR-0007, ADR-0008, ADR-0009, step v0.2.0 |

## 1. Problem

The repository holds governance docs but no application. Every later step (data layer, three views, navigation indicator) needs a Next.js app with strict TypeScript, a zero-warning linter, a formatter, unit and end-to-end tests, accessibility checks, and a single `pnpm verify` that mirrors CI. Without it, no CI job runs and no feature can ship with tests.

## 2. Goals and non-goals

**Goals**

- A runnable Next.js App Router app in development and production modes.
- Tooling that matches the accepted ADRs and `sdd.yaml`, passing `pnpm verify`.
- A coverage matrix that maps every requirement in the challenge statement and the BCNC grading guide to the step that delivers it, so none is lost.

**Non-goals** (deliberately out of scope)

- Podcast features, data fetching, the one-day cache, the sanitizer and `zod` (installed in the step that first uses them).
- The real design, responsive layout, and deployment.
- Any CI workflow change; the jobs activate once `package.json` exists.

## 3. User stories

| ID    | Priority | Story                                                                                                   |
| ----- | -------- | ------------------------------------------------------------------------------------------------------- |
| US-01 | P1       | As a grader, I want to run the app in development and production modes from the README so I can review it. |
| US-02 | P1       | As a contributor, I want one command that runs every quality gate so I know a change is safe to merge.  |
| US-03 | P1       | As a reviewer, I want lint, types and tests to fail loudly so weakened gates are visible.               |

## 4. Requirements

- REQ-0001-01: `pnpm dev` MUST serve an App Router page at `/` with unminified assets; `pnpm build && pnpm start` MUST serve minified assets. The README MUST document both modes.
- REQ-0001-02: TypeScript MUST run in `strict` mode with no `any` in application code.
- REQ-0001-03: `pnpm lint` MUST pass with zero warnings and enforce: `no-console` outside `lib/error-logging.ts` (ADR-0006), `react/no-danger` (ADR-0009), and the layer import boundaries in `sdd.yaml`.
- REQ-0001-04: `pnpm format` MUST run Prettier, and the pre-commit hook MUST format and lint staged files (lint-staged).
- REQ-0001-05: `pnpm test` MUST run Vitest with Testing Library; `pnpm coverage` MUST enforce lines 80, statements 80, branches 75, functions 80 (ADR-0008).
- REQ-0001-06: `pnpm test:e2e` MUST run Playwright on Chromium and assert that `/` renders with no console errors or warnings.
- REQ-0001-07: `pnpm test:a11y` MUST run axe on `/` and report no violations.
- REQ-0001-08: `pnpm verify` MUST run lint, typecheck, coverage, build and e2e, and pass.
- REQ-0001-09: `lib/error-logging.ts` MUST export `logError` and `logWarning`, the only code allowed to call `console.error` and `console.warn`; `logError` MUST print message and stack.
- REQ-0001-10: ADRs 0004–0009 MUST be Accepted, and `sdd.yaml`, `docs/ARCHITECTURE.md` and `docs/ERROR_HANDLING.md` MUST describe the same layers.

## 5. Acceptance criteria

- AC-0001-01 (REQ-0001-01): Given a fresh clone, when I run `pnpm install && pnpm dev`, then `/` renders; when I run `pnpm build && pnpm start`, then `/` renders from minified assets.
- AC-0001-02 (REQ-0001-03): Given a `console.log` in a component, when I run `pnpm lint`, then it fails.
- AC-0001-03 (REQ-0001-05): Given coverage below a threshold, when I run `pnpm coverage`, then it exits non-zero.
- AC-0001-04 (REQ-0001-06, REQ-0001-07): Given a production build, when e2e and a11y tests run, then both pass and the console is clean.
- AC-0001-05 (REQ-0001-08): Given a clean checkout, when I run `pnpm verify`, then it passes.
- AC-0001-06 (REQ-0001-09): Given `logError(new Error("x"))`, then `console.error` receives the message and the stack.

## 6. Cross-cutting concerns

- **Accessibility:** placeholder page uses semantic landmarks, a skip-free single `main`, visible focus; axe runs in CI (`test-a11y`).
- **Security:** no secrets, no external calls; layer boundaries and `react/no-danger` enforced by lint. New dependencies are listed in the PR.
- **Privacy:** N/A: no personal data.
- **Performance:** N/A: no budgets after ADR-0008.
- **Error states:** the logging helper exists; no user-facing error UI in this step.
- **i18n / localization:** N/A: English only.
- **SEO:** N/A: retired by ADR-0008; `metadata` title only.

## 7. Open questions

None. Decided: defer `sanitize-html` and `zod` to the step that uses them; placeholder home page; no tag push without explicit approval.

## 8. Challenge coverage matrix

"Challenge" is the Inditex statement; "Guide" is the BCNC grading guide (numbered items).

| Source requirement                                            | Delivered in                               |
| ------------------------------------------------------------- | ------------------------------------------ |
| Three views and clean URLs (`/`, `/podcast/{id}`, `/podcast/{id}/episode/{id}`), no hash | Steps 4–6 (routing skeleton in step 3)     |
| SPA: navigation never reloads the document                    | Step 3 (e2e check), steps 4–6              |
| Dev mode unminified, prod minified; README explains both (Challenge, Guide 16) | **This step**                              |
| Top 100 list from Apple, filter by title and author, instant filtering | Step 4 ([SPEC-0003](../0003-home-view/spec.md)) |
| Client cache, refetch only after one day (list and podcast detail) (Guide 14) | Step 3 ([SPEC-0002](../0002-data-layer-and-cache/spec.md)) |
| Podcast sidebar and episode list (title, date, duration, count) | Step 5 ([SPEC-0004](../0004-podcast-view/spec.md)) |
| Episode view: sidebar links, sanitized HTML description, native audio player | Step 6 ([SPEC-0005](../0005-episode-view/spec.md), ADR-0009); author link fixed in step 10 ([SPEC-0009](../0009-challenge-fidelity-fixes/spec.md)) |
| Header: title links home; loading indicator top right during navigation | Step 7 ([SPEC-0006](../0006-navigation-indicator/spec.md)); a progress bar on the header's bottom edge by owner decision ([ADR-0012](../../adr/0012-top-progress-bar-for-navigation.md), [ADR-0013](../../adr/0013-violet-accent-sticky-header-and-squarer-controls.md)) |
| allorigins proxy for CORS                                      | Not needed: iTunes sends CORS headers ([ADR-0010](../../adr/0010-two-tier-cache-and-hooks-layer.md)) |
| Errors only in the console with message and trace; clean console (Guide 5) | **This step** (helper, lint, e2e); each later step |
| Desktop Chrome only                                            | All steps (e2e on Chromium)                |
| Public repo, tags per step, conventional commits and branches (Challenge, Guide 7) | **This step** and every step (ADR-0007)    |
| README: technologies, architecture, patterns, test examples, design decisions, cache strategy (Guide 1, 4, 9, 14) | Skeleton here; full README in step 8 ([SPEC-0007](../0007-final-readme-and-deployment/spec.md)) |
| Readable, SOLID code (Guide 2)                                 | All steps; reviewed in `review-pr`         |
| Zero lint alerts and a formatter (Guide 3)                     | **This step**                              |
| Layered, modular architecture (Guide 4, 9)                     | **This step** (layer lint), all steps      |
| Responsive hand-written CSS, CSS variables (Guide 6, 19)       | Tokens here; layouts in steps 4–7          |
| Tests pass (Guide 8)                                           | **This step** (tooling), all steps         |
| Webpack-class bundler (Guide 10)                               | **This step** (Next.js)                    |
| Custom hooks (Guide 11)                                        | Steps 3–7                                  |
| Full TypeScript typing (Guide 12)                              | **This step** (strict), all steps          |
| Components from scratch, no UI libraries, Context API (Guide 13, 18) | Steps 3–7; no UI dependency here (ADR-0005) |
| Design fidelity to the mockups (Guide 15)                      | Deliberate deviation: own minimalist language ([ADR-0011](../../adr/0011-minimalist-visual-design-language.md)), breadcrumb and player order ([ADR-0014](../../adr/0014-breadcrumb-and-player-before-description.md)) |
| SSR (Guide 19)                                                 | **This step** (App Router), steps 4–6      |
| Deployment (Guide 19)                                          | Step 8 (Vercel setup documented; live once the owner connects the project) |
| Requirements met exactly (Guide 17, 20)                        | Step 8: [requirements checklist](../../REQUIREMENTS_CHECKLIST.md) |

## 9. References

- Challenge statement: `Prueba_tecnica-Frontend-INDITEX.pdf`
- Grading guide: `DOC_react_test_podcasts_guidance_senior.pdf`
