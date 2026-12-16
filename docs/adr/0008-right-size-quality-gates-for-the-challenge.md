# ADR-0008: Right-size quality gates for the challenge

|                |                                                                     |
| -------------- | ------------------------------------------------------------------- |
| **Status**     | Proposed                                                            |
| **Date**       | 2026-12-16                                                          |
| **Deciders**   | Vicente Opaso                                                       |
| **Area**       | CI/CD · Quality · Constitution amendment                            |
| **Related**    | CONSTITUTION-15 (retired), ADR-0002, ADR-0005                       |

## Context and problem statement

The template ships gates for a public, SEO-sensitive product: Lighthouse budgets for performance, accessibility and SEO, visual regression tests, a dark theme tested in every view, mobile and desktop visual baselines, and 90% coverage. None of these are graded, the app has one day of build time, and the challenge targets desktop Chrome only. Keeping them would cost most of that day on tooling and flaky baselines. Removing them quietly would break CONSTITUTION-14, so this ADR does it on the record.

## Decision drivers

- One-day delivery; graded items first (tests pass, zero-warning lint, clean console, accessibility).
- CONSTITUTION-14: gates change only through an ADR.
- Keep what protects correctness and security.

## Considered options

1. **Trim: drop SEO/Lighthouse, visual tests, and dark theme; lower coverage to 80%.**
2. **Keep every template gate.**
3. **Drop all gates except lint and unit tests.**

## Decision

**Chosen option:** "Trim", because it removes the gates that are not graded and slow to build, and keeps the ones that catch real defects.

Removed:

- CONSTITUTION-15 (SEO and performance budgets) is retired. The Lighthouse workflow, `lighthouserc.json`, `performance.budgets`, and `docs/SEO_GUIDE.md` are removed.
- Visual regression tests (`test:visual`) and the dark theme. One light theme, checked at desktop width.

Changed:

- Coverage thresholds: lines 80, statements 80, branches 75, functions 80.

Kept as required checks: `pr-template-check`, `test-coverage-check`, `sdd-check`, `audit-secrets`, `verify`, `test-e2e`, `test-a11y` (axe on each view), `codeql` (free once the repository is public).

### Consequences

**Positive**

- CI fits the timeline; remaining gates match what graders check.

**Negative**

- No automatic guard on performance or layout drift. Reviewed manually before each step tag.

## Validation

- `node scripts/check-sdd-refs.mjs` passes with the reduced `required-checks`.
- CI on the scaffold PR shows only the kept checks.

## Pros and cons of the options

### Keep every gate

- Good: strongest safety net.
- Bad: not graded; days of setup and baseline upkeep.

### Lint and unit tests only

- Good: fastest.
- Bad: loses e2e, accessibility, and security checks that graders and users notice.

## Follow-ups

- [x] `docs/CONSTITUTION.md`, `sdd.yaml`, CI workflows, and docs updated
- [ ] Update branch protection to the kept checks once the repository is public
