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
  N -->|fetch, cached one day| X[Apple iTunes RSS and Lookup APIs]
  U -->|direct fetch, only if nothing fresh is cached| X
  U --- S[(localStorage<br/>one-day cache)]
  CI[CI/CD] -->|deploys prebuilt artifact| V[Vercel]
  V --> N
```

There is no backend of our own. Third-party services and the data they receive are listed in `sdd.yaml` (`security.external-services`).

## 3. Layers and boundaries

| Layer  | Location          | Responsibility                                                         | May import | Must not import |
| ------ | ----------------- | ---------------------------------------------------------------------- | ---------- | --------------- |
| UI     | `app/components`  | Presentational components and interaction; props in, events out        | domain     | infra, state    |
| State  | `app/hooks`, `app/providers` | Cache-first hooks and Context providers ([ADR-0010](./adr/0010-two-tier-cache-and-hooks-layer.md)) | domain, infra | ui |
| Routes | `app/**/page`, `app/layout`, route containers | Load data on the server, compose UI with state; metadata | ui, state, domain, infra | n/a |
| Domain | `lib`             | Pure logic, schemas, types, formatting; no React or Next               | n/a        | ui, infra       |
| Infra  | `lib/infra`       | External I/O: iTunes client, proxy, browser-storage cache              | domain     | ui              |

Rules (CONSTITUTION-04 to -07):

1. Dependencies point inward: UI, state, routes and infra depend on domain; domain depends on nothing.
2. UI does no I/O: no `fetch`, no storage, no `process.env`.
3. Infra is the only layer that calls `fetch` or `localStorage`, and it validates every response with a schema before returning it.
4. A new layer needs an ADR and an `sdd.yaml` update.
5. Boundaries are enforced by `no-restricted-imports` in `eslint.config.mjs` (alias and relative paths), so a violation fails `pnpm lint`.

## 4. Data flow

```mermaid
sequenceDiagram
  participant B as Browser
  participant P as Page (server)
  participant I as Infra client
  participant H as Hook (browser)
  participant C as localStorage
  B->>P: first request for a view
  P->>I: load list or detail (Next data cache, one day)
  I->>I: fetch, then validate with zod
  I-->>P: typed data (or undefined after a logged failure)
  P-->>B: HTML plus initialData for the client container
  B->>H: hydrate: useCachedResource(key, initialData)
  H->>C: read entry
  alt entry at most one day old
    C-->>H: use it, no request
  else stale or missing
    H->>C: seed from initialData, or load in the browser when there is none, then write
  end
```

Cache keys are `podcaster:top-podcasts:v2` and `podcaster:podcast:<id>:v3`; entries are `{ fetchedAt, data }` and are validated on read. The decision and trade-offs are in [ADR-0010](./adr/0010-two-tier-cache-and-hooks-layer.md).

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
  hooks/                Cache-first data hooks (state layer)
  providers/            Context providers (state layer)
  podcast/              Podcast and episode routes with their containers
lib/                    Domain logic, schemas, types, error-logging.ts (no React)
  infra/                External adapters: iTunes client, storage cache
  podcasts/             Schemas, mappers, filter and formatters
styles/                 Design tokens (tokens.css)
e2e/                    Playwright flows (*.spec.ts), axe audits (*.a11y.ts), fixture server
docs/                   Governance, standards, ADRs, specs, component docs
scripts/                Repo automation (checks, audits)
.github/                CI, templates, ownership, dependency automation
```

Unit and component tests sit next to the code they cover as `*.test.ts(x)`.

## 8. Decision trees

**Where do I add a page?** Create the route under `app/`, load data with a loader in `app/server-data.ts`, read it in a client container through a hook, and add an e2e test and an axe case.

**Where does this logic go?** If it has no React or I/O: `lib/`. If it calls `fetch` or `localStorage`: `lib/infra`, called from a page loader or a hook. If it only shapes pixels: `app/components`.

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
