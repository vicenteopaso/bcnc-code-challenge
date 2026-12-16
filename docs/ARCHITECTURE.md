# Architecture

> Layers and the directory map below are enforced by `eslint.config.mjs` and mirror the `standards.architecture` section of `sdd.yaml`. When they disagree, `sdd.yaml` wins and this file is the bug.

## 1. Goals

- **Correct and secure by default.** Boundaries and validation make the safe path the easy path.
- **Fast and accessible.** Server rendering, small bundles, semantic HTML.
- **Changeable.** Clear layers and tests let people and agents modify the system without fear.
- **Explainable.** Every significant decision has an ADR; every feature has a spec.

Non-goals: a backend, authentication, i18n, SEO budgets, a dark theme, and small-screen support beyond a responsive layout (desktop Chrome is the target, [ADR-0008](./adr/0008-right-size-quality-gates-for-the-challenge.md)).

## 2. System context

```mermaid
flowchart LR
  U[Browser] -->|first request| N[Next.js server<br/>server-rendered HTML]
  U -->|client-side navigation| U
  N -->|fetch| X[Apple iTunes RSS and Lookup APIs]
  U -->|fetch, if CORS requires| P[allorigins.win proxy]
  P --> X
  U --- S[(localStorage<br/>one-day cache)]
  CI[CI/CD] -->|deploys prebuilt artifact| V[Vercel]
  V --> N
```

There is no backend of our own. Third-party services and the data they receive are listed in `sdd.yaml` (`security.external-services`).

## 3. Layers and boundaries

| Layer  | Location          | Responsibility                                                         | May import | Must not import |
| ------ | ----------------- | ---------------------------------------------------------------------- | ---------- | --------------- |
| UI     | `app/components`  | Presentational components and interaction; props in, events out        | domain     | infra           |
| Routes | `app/**/page`, `app/layout` | Fetch through infra, validate, pass data to UI; metadata     | ui, domain, infra | n/a      |
| Domain | `lib`             | Pure logic, schemas, types, formatting; no React or Next               | n/a        | ui, infra       |
| Infra  | `lib/infra`       | External I/O: iTunes client, proxy, browser-storage cache              | domain     | ui              |

Rules (CONSTITUTION-04 to -07):

1. Dependencies point inward: UI, routes and infra depend on domain; domain depends on nothing.
2. UI does no I/O: no `fetch`, no storage, no `process.env`.
3. Infra is the only layer that calls `fetch` or `localStorage`, and it validates every response with a schema before returning it.
4. A new layer needs an ADR and an `sdd.yaml` update.
5. Boundaries are enforced by `no-restricted-imports` in `eslint.config.mjs` (alias and relative paths), so a violation fails `pnpm lint`.

## 4. Data flow

```mermaid
sequenceDiagram
  participant B as Browser
  participant P as Page (server or client)
  participant I as Infra adapter
  participant S as Schema
  participant D as Domain
  B->>P: navigate to a view
  P->>I: load podcasts or episodes
  I->>I: cache fresh (under one day)? return it
  I->>S: parse the API response
  S-->>I: typed data, or an error logged through lib/error-logging.ts
  I-->>P: typed data
  P->>D: filter, format dates and durations
  D-->>P: view data
  P-->>B: HTML and props for UI components
```

The cache step arrives with the data layer and its own ADR ([ADR-0004](./adr/0004-nextjs-ssr-with-client-side-navigation.md) follow-up).

## 5. Data and contracts

- Every boundary has a schema (request, response, config, content frontmatter). Types are inferred from schemas.
- Schemas live next to the domain logic they describe and are shared with tests.
- Breaking contract changes need a spec, a migration plan, and an ADR if the contract is public.

## 6. Cross-cutting concerns

| Concern        | Where it lives                       | Reference                                   |
| -------------- | ------------------------------------ | ------------------------------------------- |
| Error handling | central logging helper, error boundaries | [Error Handling](./ERROR_HANDLING.md)    |
| Security       | middleware, headers config, validation | [Security Policy](./SECURITY_POLICY.md)    |
| Config         | validated env module                 | [Configuration](./CONFIGURATION.md)         |
| Observability  | logger, tracing, error tracker       | [Observability](./OBSERVABILITY.md)         |
| Accessibility  | components, tokens, tests            | [Accessibility](./ACCESSIBILITY.md)         |
| Metadata       | Next.js `metadata` exports           | (SEO gates retired by ADR-0008)             |

## 7. Directory map

```text
app/                    Routes, layouts, global styles
  components/           Presentational components (CSS Modules next to each)
lib/                    Domain logic, schemas, types, error-logging.ts (no React)
  infra/                External adapters: iTunes client, storage cache
styles/                 Design tokens (tokens.css)
e2e/                    Playwright flows (*.spec.ts) and axe audits (*.a11y.ts)
docs/                   Governance, standards, ADRs, specs, component docs
scripts/                Repo automation (checks, audits)
.github/                CI, templates, ownership, dependency automation
```

Unit and component tests sit next to the code they cover as `*.test.ts(x)`.

## 8. Decision trees

**Where do I add a page?** Create the route under `app/`, load data through an infra adapter, add an e2e test and an axe test.

**Where does this logic go?** If it has no React or I/O: `lib/`. If it calls `fetch` or `localStorage`: `lib/infra`, called from a page or hook. If it only shapes pixels: `app/components`.

**Do I need to update `sdd.yaml`?** Yes when you add a layer, change a boundary, add an external service, change CI gates or coverage thresholds, or add a new class of dependency. Otherwise no.

**Do I need a spec? An ADR?** See the change tiers in [SDD Guide §3](./SDD_GUIDE.md).

**What tests do I add?** Pure logic: unit. Component behavior: component test with role queries. A user flow: e2e. New interaction pattern: a11y check.

## 9. Build and delivery

1. Developer opens a PR from a short-lived branch.
2. CI runs governance checks, lint, typecheck, unit tests with coverage, build, e2e, a11y, CodeQL.
3. A preview deployment is created per PR.
4. After review and green checks, the PR merges to `main`.
5. CI builds the production artifact and deploys it. See [Deployment](./DEPLOYMENT.md) and [Release Process](./RELEASE_PROCESS.md).

## 10. Performance

- Server-render by default; hydrate only what is interactive.
- No automated performance budgets ([ADR-0008](./adr/0008-right-size-quality-gates-for-the-challenge.md)); check with Chrome DevTools before each step tag.
- Optimize images, fonts, and third-party scripts; avoid layout shift.

## 11. Related

[Constitution](./CONSTITUTION.md) · [SDD Guide](./SDD_GUIDE.md) · [Engineering Standards](./ENGINEERING_STANDARDS.md) · [ADR index](./adr/README.md)
