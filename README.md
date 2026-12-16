# podcaster

Podcaster: a Next.js single-page app to browse Apple's top 100 music podcasts and play their episodes (BCNC front-end technical challenge).

## Status

Built in tagged steps, one pull request per step ([ADR-0007](./docs/adr/0007-merge-commits-and-a-tag-per-step.md)); `v0.0.0` is the untouched template clone. This section is updated in every step.

| Step | Tag      | What it delivers                                                                 | State   |
| ---- | -------- | -------------------------------------------------------------------------------- | ------- |
| 1    | `v0.1.0` | Governance adapted to the challenge: project description and proposed ADRs        | Done    |
| 2    | `v0.2.0` | Next.js scaffold with strict TypeScript, lint, tests and `pnpm verify`            | Done    |
| 3    | `v0.3.0` | Data layer, one-day cache, hooks, Context state and the three routes              | Done    |
| 4    | `v0.4.0` | Home view: card grid, instant filter and counter                                  | Done    |
| 5    | `v0.5.0` | Podcast view: sidebar, episode count and episode table, `next/image`, breadcrumb  | Done    |
| 6    | `v0.6.0` | Episode view: sanitized HTML description and native audio player                  | Done    |
| 7    | `v0.7.0` | Header navigation indicator: a top progress bar (deliberate deviation, ADR-0012)  | Done    |
| 8    | —        | Full README, Vercel deployment and the final requirements checklist               | Pending |

## What this is

A solution to the BCNC / Inditex front-end technical challenge, built with **spec-driven development (SDD)**: humans and AI agents work from the same written, versioned, machine-checked intent. The repository started from [web-app-sdd-template](https://github.com/vicenteopaso/web-app-sdd-template) and was adapted to the challenge rules.

Stack: Next.js App Router (server-rendered first load, client-side navigation), React with strict TypeScript, Context API, hand-written CSS with custom properties, pnpm, Vitest, Playwright, Vercel.

## Design decisions

| ADR | Decision |
| --- | -------- |
| [0004](./docs/adr/0004-nextjs-ssr-with-client-side-navigation.md) | Next.js App Router with server rendering and client-side navigation |
| [0005](./docs/adr/0005-hand-written-css-without-tailwind.md) | Hand-written CSS with custom properties instead of Tailwind |
| [0006](./docs/adr/0006-log-errors-to-the-browser-console.md) | Log errors to the browser console through one helper |
| [0007](./docs/adr/0007-merge-commits-and-a-tag-per-step.md) | Merge commits and one tag per step |
| [0008](./docs/adr/0008-right-size-quality-gates-for-the-challenge.md) | Right-size quality gates for the challenge |
| [0009](./docs/adr/0009-sanitize-episode-html-in-one-helper.md) | Sanitize episode HTML in one helper |
| [0010](./docs/adr/0010-two-tier-cache-and-hooks-layer.md) | Two-tier one-day cache and a hooks layer |
| [0011](./docs/adr/0011-minimalist-visual-design-language.md) | Minimalist visual design language, not the mockups |
| [0012](./docs/adr/0012-top-progress-bar-for-navigation.md) | A top progress bar for navigation, a deliberate deviation from "upper right corner" |
## How it works

```text
Constitution  →  sdd.yaml  →  ADRs  →  Feature specs  →  Docs  →  Code & tests
 (invariants)   (system spec)  (why)     (what/how)       (how-to)  (reality)
```

Higher artifacts win. Changes are tiered by risk, so a typo fix stays a one-line PR while a new architectural layer gets a spec, plan, and ADR. CI checks that the system spec is valid, that every Constitution invariant has declared enforcement, that PRs carry tests and follow the template, and that docs do not have broken links.

Read [`docs/SDD_GUIDE.md`](./docs/SDD_GUIDE.md) for the workflow.

## What's included

| Area                  | Contents                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------ |
| Governance            | [Constitution](./docs/CONSTITUTION.md), [`sdd.yaml`](./sdd.yaml) + schema, [ADRs](./docs/adr/README.md), [spec templates](./docs/specs/README.md) |
| AI-agent setup        | [`AGENTS.md`](./AGENTS.md), [`CLAUDE.md`](./CLAUDE.md), Copilot instructions, [slash commands](./.claude/commands), [AI guardrails](./docs/AI_GUARDRAILS.md), [forbidden patterns](./docs/FORBIDDEN_PATTERNS.md) |
| Engineering docs      | [Standards](./docs/ENGINEERING_STANDARDS.md), [architecture](./docs/ARCHITECTURE.md), [testing](./docs/TESTING.md), [errors](./docs/ERROR_HANDLING.md), [API patterns](./docs/API_PATTERNS.md), [accessibility](./docs/ACCESSIBILITY.md), [design system](./docs/DESIGN_SYSTEM.md) |
| Operations docs       | [Configuration](./docs/CONFIGURATION.md), [deployment](./docs/DEPLOYMENT.md), [releases](./docs/RELEASE_PROCESS.md), [observability](./docs/OBSERVABILITY.md), [security](./docs/SECURITY_POLICY.md) |
| Review                | [Review checklist](./docs/REVIEW_CHECKLIST.md), PR and issue templates                     |
| Automation            | GitHub Actions (CI, CodeQL, audit, release notes, labels), Dependabot, CODEOWNERS          |
| Scripts               | SDD traceability, doc links, PR checks, secret scan, template init (dependency-free Node)  |

The full map is in [`docs/README.md`](./docs/README.md).

## Run it

Requires Node 24 (see `.nvmrc`) and pnpm (`corepack enable`).

```bash
pnpm install
```

**Development mode** (unminified assets, source maps, hot reload) at <http://localhost:3000>:

```bash
pnpm dev
```

**Production mode** (minified, bundled assets) at <http://localhost:3000>:

```bash
pnpm build
pnpm start
```

## Quality gates

| Command | What it does |
| ------- | ------------ |
| `pnpm lint` | ESLint, zero warnings; also enforces the layer boundaries, `no-console` and `react/no-danger` |
| `pnpm typecheck` | TypeScript in strict mode |
| `pnpm format` | Prettier |
| `pnpm test` / `pnpm coverage` | Vitest and Testing Library; coverage thresholds 80/80/75/80 |
| `pnpm test:e2e` | Playwright on Desktop Chrome against the production build (run `pnpm build` first) |
| `pnpm test:a11y` | axe audit (WCAG 2.1 AA) against the production build |
| `pnpm verify` | lint, typecheck, coverage, build and e2e: what CI runs |

First-time Playwright setup: `pnpm exec playwright install chromium`.

Governance checks run without any application code:

```bash
node scripts/check-sdd-refs.mjs
node scripts/check-doc-links.mjs
node scripts/scan-secrets.mjs
```

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md). Security reports: [`SECURITY.md`](./SECURITY.md). Support: [`SUPPORT.md`](./SUPPORT.md).

## License

[MIT](./LICENSE)
