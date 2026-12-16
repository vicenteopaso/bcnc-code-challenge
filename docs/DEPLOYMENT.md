# Deployment

How code gets from `main` to production, repeatably. If a step is manual, it is documented here.

> **Template note:** Vercel is the default target because it pairs well with Next.js. The pattern — build in CI, deploy the prebuilt artifact, preview per PR, scripted rollback — carries to any host.

## 1. Strategy

- **CI-driven deploys.** Build in GitHub Actions and deploy the prebuilt artifact, so every quality gate runs before anything ships. Disable the platform's auto-deploy-on-push so a commit cannot bypass CI.
- **Preview per PR.** Each PR gets an isolated preview URL; the link is posted on the PR.
- **Promotion = merge.** Merging to `main` deploys to production.
- **Environments:** `development` (local), `preview` (per PR), `production`.

## 2. Pipeline

```mermaid
flowchart LR
  PR[Pull request] --> CI[CI gates]
  CI --> PV[Build + deploy preview]
  PV --> RV[Review]
  RV --> M[Merge to main]
  M --> CI2[CI gates]
  CI2 --> PD[Build + deploy production]
  PD --> SM[Smoke test + monitor]
```

Workflow responsibilities (`.github/workflows/`):

| Workflow                | Trigger        | Does                                                   |
| ----------------------- | -------------- | ------------------------------------------------------ |
| `ci.yml`                | PR, push       | Governance checks, lint, typecheck, tests, build, e2e, a11y |
| `deploy.yml`            | PR, push `main`| Pull platform settings, build, deploy preview/production. Skipped until `DEPLOY_PROJECT_ID` is set |
| `codeql.yml`            | PR, weekly     | Static security analysis                               |
| `security-audit.yml`    | Manifest change, weekly | Dependency audit, opens an issue on scheduled failures |
| `release-drafter.yml`   | push `main`    | Drafts release notes from PR labels                    |

Skip builds for changes that cannot affect the artifact (docs-only, tests-only) using path filters or the platform's ignored-build-step.

## 3. Required secrets and variables

Set in GitHub: **Settings → Secrets and variables → Actions**.

| Name                      | Kind     | Purpose                                  |
| ------------------------- | -------- | ---------------------------------------- |
| `DEPLOY_TOKEN`            | Secret   | Platform API token (scoped to this project) |
| `DEPLOY_ORG_ID`           | Variable | Platform organization/team ID            |
| `DEPLOY_PROJECT_ID`       | Variable | Platform project ID                      |

Runtime application variables are set on the platform per environment. See [Configuration](./CONFIGURATION.md).

> **Current state (2026-12-16):** deploys are CI-driven. The `DEPLOY_TOKEN` secret and the `DEPLOY_PROJECT_ID` and `DEPLOY_ORG_ID` variables are set, Vercel's Git-triggered builds are turned off (Ignored Build Step: "Don't build anything"), and a manual run of the Deploy workflow succeeded. A push to `main` deploys to production at <https://bcnc.opa.so>; a pull request deploys a preview. The project was first imported through Vercel's Git integration, which is why step 2 is a setting and not a disconnect.

### First-time setup for Podcaster (Vercel, one time, owner only)

The app needs **no environment variables** in any environment, and `ITUNES_API_BASE_URL` must stay unset (it is for the end-to-end tests only).

1. **Create the project.** In Vercel, _Add New → Project_, import `vicenteopaso/bcnc-code-challenge`, framework preset _Next.js_, leave build settings and environment variables as they are, and deploy once (or cancel the first build).
2. **Turn off Git-triggered builds.** Project → _Settings → Build and Deployment → Ignored Build Step_ → Behavior: **Don't build anything** → _Save_. (The _Git_ settings page has no deploy toggle; _Disconnect_ would also remove the PR comments and the repository link, so do not use it.) Deploys made with the CLI and `--prebuilt`, as `deploy.yml` does, are not affected.
3. **Create a token.** Vercel account → _Settings → Tokens_ → create a token scoped to the team with a short expiry you will renew.
4. **Find the IDs.** Project → _Settings → General_ → copy the **Project ID**; team → _Settings_ → copy the **Team ID** (for a personal account, the account ID).
5. **Set them in GitHub** (_Settings → Secrets and variables → Actions_): secret `DEPLOY_TOKEN`, variables `DEPLOY_PROJECT_ID` and `DEPLOY_ORG_ID`. Create the GitHub environments `preview` and `production` if prompted.
6. **Deploy.** Re-run the _Deploy_ workflow on `main` (_Actions → Deploy → Run workflow_). The workflow job stays skipped until `DEPLOY_PROJECT_ID` exists.
7. **Verify** with the checklist in section 8, then put the production URL at the top of the README.

Never commit the token. If it leaks, revoke it in Vercel at once.

## 4. Branch protection (set manually; not stored in git)

On `main`:

- [ ] Require a pull request and at least one approving review
- [ ] Require review from code owners
- [ ] Require status checks listed in `sdd.yaml` (`devex.ci.required-checks`), with branches up to date
- [ ] Restrict force pushes and deletions; do not allow bypass for admins
- [ ] Allow merge commits; do not require linear history or squash merging ([ADR-0007](./adr/0007-merge-commits-and-a-tag-per-step.md))
- [ ] Enable secret scanning and push protection, Dependabot alerts, and code scanning (the `codeql` check needs it; private repositories need GitHub Code Security)

## 5. Local build

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start   # serve the production build locally
```

## 6. Manual redeploy

Use only when automation is unavailable.

1. **Re-run the workflow:** Actions → _Deploy_ → _Run workflow_ on `main`.
2. **Empty commit:** `git commit --allow-empty -m "chore: redeploy"` via a PR (never push to `main` directly).
3. **CLI:** `vercel pull && vercel build --prod && vercel deploy --prebuilt --prod` with a scoped token.

## 7. Rollback

Roll back first, diagnose second.

1. Promote the previous good deployment (platform dashboard or CLI: `vercel rollback`).
2. Confirm error rate and key flows recovered.
3. Open a revert PR if the cause is a code change, or fix forward if the cause is configuration.
4. Write the incident up (timeline, cause, action items).

Database or data migrations must be backward compatible for one release so a rollback is safe. Prefer expand → migrate → contract.

## 8. Post-deploy verification

- [ ] Smoke test: the home page lists 100 podcasts; filter "radio" updates the counter; a podcast opens with its episodes; an episode opens, its audio loads, and the description shows; the browser console has no errors
- [ ] Open a deep link (an episode URL) in a new tab: it renders server-side
- [ ] Web Vitals look healthy (manual check)
- [ ] Release notes drafted; version tag applied (see [Release Process](./RELEASE_PROCESS.md))

## 9. Troubleshooting

| Symptom                                   | Likely cause and fix                                                        |
| ----------------------------------------- | --------------------------------------------------------------------------- |
| Platform builds every commit on its own   | Auto-deploy still enabled. Disable "Git integration" deploys for this project |
| Workflow cannot pull platform settings    | Wrong token scope or project/org IDs. Re-issue the token; check variables   |
| Preview missing on a PR                   | Path filter skipped the build, or the job failed. Check the workflow run    |
| Build fails only in CI                    | Missing environment variable or version drift. Match `.nvmrc`; check [Configuration](./CONFIGURATION.md) |
| Works in preview, fails in production     | Environment-specific variable missing in production scope                   |

## Related

[Release Process](./RELEASE_PROCESS.md) · [Configuration](./CONFIGURATION.md) · [Observability](./OBSERVABILITY.md) · [Security Practices](./SECURITY_POLICY.md)
