# Plan: SPEC-0007 Final README, requirements checklist and deployment

| Field  | Value                |
| ------ | -------------------- |
| Spec   | [spec.md](./spec.md) |
| ADR    | None                 |
| Status | implemented                |

## 1. Approach

Documentation and configuration only. Build the checklist first (it forces evidence for every row), then write the README from verified facts, then deployment docs. Deployment itself needs the owner's Vercel project and GitHub secrets; the existing `deploy.yml` stays as is and runs once `DEPLOY_PROJECT_ID` is set.

## 2. Constitution check

| Invariant group           | Complies? | Notes                                                   |
| ------------------------- | --------- | ------------------------------------------------------- |
| Governance (01–03, 16–18) | Yes       | Spec first; docs match code                             |
| Architecture (04–07)      | Yes       | No code change                                          |
| Security (08–10, 19)      | Yes       | No secrets; token only in GitHub secrets                |
| Quality (12–14)           | Yes       | `pnpm verify` and the governance scripts                |

## 3. Design

Files: `README.md` (rewrite), `docs/REQUIREMENTS_CHECKLIST.md` (new), `docs/DEPLOYMENT.md` (Vercel path), `docs/CONFIGURATION.md` and `.env.example` (remove unused template variables), SPEC-0001 matrix, `CHANGELOG.md`, version.

## 4. Testing strategy

Governance scripts, `pnpm verify`, and a browser smoke on the live URL after the owner sets up Vercel.

## 5. Rollout and rollback

Revert the merge commit. Deployment can be turned off by clearing `DEPLOY_PROJECT_ID`.
