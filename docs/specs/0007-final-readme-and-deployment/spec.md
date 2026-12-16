# SPEC-0007: Final README, requirements checklist and deployment

| Field   | Value                                     |
| ------- | ----------------------------------------- |
| Status  | implemented                                     |
| Tier    | 2                                         |
| Owner   | @vicenteopaso                             |
| Created | 2026-12-16                                |
| Related | SPEC-0001 matrix, ADR-0007, ADR-0011, ADR-0012, step v0.8.0 |

## 1. Problem

The README still describes the template. A reviewer who only reads it and opens a URL cannot see the technologies, architecture, patterns, tests, cache strategy or the deliberate deviations, and there is no live deployment or proof that every requirement is met.

## 2. Goals and non-goals

**Goals**

- A README that covers what the grading guide asks for: run in dev and production mode, technologies, architecture, patterns and custom hooks, cache strategy, tests with examples, design decisions and known limits.
- A requirements checklist mapping every challenge and guide item to a status and evidence.
- A documented, repeatable Vercel deployment through CI (build in CI, deploy the prebuilt artifact), and a smoke check of the live URL.
- Configuration docs that match what the code reads.

**Non-goals**

- New features or behaviour changes.
- Creating the Vercel project, token or GitHub secrets (owner-only; the exact steps are documented).
- Branch protection settings (owner-only, already documented).

## 3. User stories

| ID    | Priority | Story                                                                                  |
| ----- | -------- | -------------------------------------------------------------------------------------- |
| US-01 | P1       | As a reviewer, I want to run the app in dev and production mode from the README alone. |
| US-02 | P1       | As a reviewer, I want to see each requirement and where it is met.                     |
| US-03 | P1       | As a reviewer, I want to open the deployed app.                                        |
| US-04 | P2       | As a maintainer, I want deployment to be repeatable from the docs.                     |

## 4. Requirements

- REQ-0007-01: The README MUST contain: overview and routes, run instructions for development (unminified) and production (minified), technologies with reasons, architecture with a layer diagram, patterns and custom hooks, cache strategy, tests with examples, design decisions including the two deliberate deviations, and known limits; every link MUST resolve.
- REQ-0007-02: `docs/REQUIREMENTS_CHECKLIST.md` MUST list each item of the SPEC-0001 matrix with a status (`Done`, `Deviation`, `Not needed`), the delivering step and evidence (file, test or command); it MUST NOT claim anything that is not demonstrable.
- REQ-0007-03: The deviations (own design language, top progress bar) MUST be marked intentional and link their ADRs.
- REQ-0007-04: `docs/DEPLOYMENT.md` MUST give the exact path to create the Vercel project, set the GitHub secret and variables, and verify a deployment; the README MUST link the live URL once it exists.
- REQ-0007-05: `.env.example` and `docs/CONFIGURATION.md` MUST list only variables the code reads, and MUST say `ITUNES_API_BASE_URL` is for tests and never set in production.
- REQ-0007-06: The README status table MUST show all steps done; version `0.8.0`.

## 5. Acceptance criteria

- AC-0007-01 (REQ-0007-01): Given a clean clone, then the README's commands run the app in both modes.
- AC-0007-02 (REQ-0007-02): Given any checklist row, then its evidence exists in the repository.
- AC-0007-03 (REQ-0007-04): Given the deployed URL, then the home page lists 100 podcasts, a podcast and an episode open, the audio player loads, and the console has no errors.
- AC-0007-04 (REQ-0007-01, -06): `check-doc-links`, `check-sdd-refs` and `check-version-sync` pass, and `pnpm verify` passes.

## 6. Cross-cutting concerns

- **Security:** no secrets in the repo; deployment token only as a GitHub secret; `ITUNES_API_BASE_URL` unset in production.
- **Privacy / performance / i18n / SEO:** N/A (documentation and deployment only).
- **Accessibility:** README headings and tables are structured for screen readers.
- **Error states:** a failed deployment leaves the previous production deployment live.

## 7. Open questions

None. Decided: CI-driven Vercel deploy via `deploy.yml`; version `0.8.0`; README in English.

## 8. Matrix updates

The SPEC-0001 rows "README…", "Deployment" and "Requirements met exactly" move to **This step**.

## 9. References

- Challenge statement and grading guide (see SPEC-0001 §9)
- [docs/DEPLOYMENT.md](../../DEPLOYMENT.md)
