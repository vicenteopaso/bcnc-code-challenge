# podcaster

Podcaster: a Next.js single-page app to browse Apple's top 100 music podcasts and play their episodes (BCNC / Inditex front-end technical challenge).

**Live app:** <https://bcnc.opa.so> (Vercel; see [Deployment](./docs/DEPLOYMENT.md)). · **Requirements:** [checklist](./docs/REQUIREMENTS_CHECKLIST.md)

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
| 7    | `v0.7.0` | Header navigation indicator: a progress bar (deliberate deviation, ADR-0012)      | Done    |
| 8    | `v0.8.0` | Full README, requirements checklist and Vercel deployment setup                    | Done    |
| 9    | `v0.9.0` | UI polish: violet accent, sticky header with a divider bar, squarer input, text wrapping fix | Done    |
| 10   | `v0.10.0` | Audit fixes: sidebar author link, "Author:" prefix, count badge, description paragraphs, cache cleanup, deviations documented | Done    |

## What it does

| View | URL | Shows |
| ---- | --- | ----- |
| Home | `/` | The top 100 podcasts as cards ("Author: …"), with an instant filter by title or author and a count badge |
| Podcast | `/podcast/{id}` | Artwork, title, author, description, episode count and a table of episodes (title, date, duration) |
| Episode | `/podcast/{id}/episode/{id}` | The same sidebar (artwork, title and author link back to the podcast), the episode with its sanitized description and a native audio player |

Navigation between views never reloads the document, and the header's bottom divider turns into a progress bar while a navigation is pending. Every view also works as a first, server-rendered request, so deep links work.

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

No environment variables are needed. The app calls Apple's public iTunes API; see [Configuration](./docs/CONFIGURATION.md).

## Technologies and why

| Choice | Why |
| ------ | --- |
| Next.js (App Router) and React | Server-rendered first load with client-side navigation as a single-page app ([ADR-0004](./docs/adr/0004-nextjs-ssr-with-client-side-navigation.md)); the bundler is Turbopack |
| TypeScript, strict | Full typing, no `any` (lint-enforced) |
| React Context and hooks | State without a library; custom hooks hold the data logic ([ADR-0010](./docs/adr/0010-two-tier-cache-and-hooks-layer.md)) |
| Hand-written CSS with custom properties | No UI library or Tailwind ([ADR-0005](./docs/adr/0005-hand-written-css-without-tailwind.md)); tokens in `styles/tokens.css`, CSS modules per component |
| zod | Validates every response from Apple at the boundary |
| sanitize-html | Episode descriptions are third-party HTML, so they are sanitized in one place ([ADR-0009](./docs/adr/0009-sanitize-episode-html-in-one-helper.md)) |
| Vitest and Testing Library, Playwright, axe | Unit, component, end-to-end and accessibility tests |
| pnpm, ESLint (zero warnings), Prettier | Reproducible installs and a clean codebase |

The only runtime dependencies are `next`, `react`, `react-dom`, `zod` and `sanitize-html`.

## Architecture

Four layers, enforced by lint rules (`eslint.config.mjs`) so a wrong import fails the build:

```text
app/components   UI: presentational, no I/O          may import: domain
app/hooks        State: hooks and providers          may import: domain, infra
app/providers
lib              Domain: pure types, rules, helpers  may import: nothing else
lib/infra        Infra: iTunes client, storage cache may import: domain
```

Data flow: the server loads the list (and a podcast's detail) from Apple with a one-day data cache and passes it down as `initialData`; in the browser, hooks read a one-day `localStorage` cache and call Apple directly only when nothing fresh is stored.

More detail: [Architecture](./docs/ARCHITECTURE.md), component docs in [`docs/components/`](./docs/components/README.md).

## Patterns and custom hooks

| Pattern | Where |
| ------- | ----- |
| Custom hooks | `useCachedResource` (generic cache plus fetch), `useTopPodcasts`, `usePodcastDetail`, `usePodcastSidebarData`, `useNavigationPending`: all in `app/hooks/` |
| Context API | `app/providers/CatalogProvider.tsx` shares the podcast catalog across views |
| Schema at the boundary | `lib/podcasts/schemas.ts` (zod) and `lib/podcasts/mappers.ts` turn Apple's payload into app types |
| One helper per concern | `lib/error-logging.ts` (the only place that writes to the console), `lib/sanitize-html.ts` with `SafeHtml` (the only place that renders raw HTML), `NavLink` (the only link component) |
| External store | `lib/navigation-status.ts` bridges `NavLink` and the header indicator without breaking layers |

## Cache strategy

Two tiers, one day of freshness ([ADR-0010](./docs/adr/0010-two-tier-cache-and-hooks-layer.md)):

1. **Server:** Next's data cache keeps Apple's responses for 86,400 seconds, so the server-rendered HTML is built from cached data.
2. **Browser:** `localStorage` entries `{ fetchedAt, data }`, validated with zod when read. A fresh entry is used as is; a stale or invalid one triggers a refetch. Keys are versioned (`podcaster:top-podcasts:v2`, `podcaster:podcast:<id>:v3`), and entries of older versions are removed on load.

Podcast detail is fetched with Apple's lookup API, which also supplies the episodes, so episode deep links work without visiting the podcast first. Apple's CORS headers allow direct browser calls, so the suggested CORS proxy is not used.

## Tests

| Level | Tool | Command | Example |
| ----- | ---- | ------- | ------- |
| Unit | Vitest | `pnpm test` | `lib/podcasts/filter.test.ts`, `lib/sanitize-html.test.ts` |
| Component | Vitest and Testing Library | `pnpm test` | `app/components/FilterBar.test.tsx` |
| End to end | Playwright (Desktop Chrome) | `pnpm test:e2e` | `e2e/episode-view.spec.ts`: a hostile description renders as safe text and its script never runs |
| Accessibility | axe via Playwright | `pnpm test:a11y` | `e2e/views.a11y.ts`: no WCAG 2.1 AA violations on the three views |

End-to-end tests run against a production build with a local fixture server standing in for Apple, so they are deterministic. Coverage thresholds are enforced by `pnpm coverage`.

A representative test, from `lib/navigation-status.test.ts`:

```ts
it("stays pending until every overlapping navigation has ended", () => {
  const first = beginNavigation();
  const second = beginNavigation();

  first();
  expect(getSnapshot()).toBe(true);

  second();
  expect(getSnapshot()).toBe(false);
});
```

## Design decisions

The decisions are recorded as ADRs. These are **deliberate deviations from the challenge documents**, taken on purpose; the [requirements checklist](./docs/REQUIREMENTS_CHECKLIST.md#deliberate-deviations-and-extensions) lists every one, with smaller extensions:

1. **Own visual design instead of the mockups** ([ADR-0011](./docs/adr/0011-minimalist-visual-design-language.md)): a minimalist, clean language of my own, not copied from the mockups or from Apple.
2. **A progress bar instead of a top-right indicator** ([ADR-0012](./docs/adr/0012-top-progress-bar-for-navigation.md), refined by [ADR-0013](./docs/adr/0013-violet-accent-sticky-header-and-squarer-controls.md)): the header's divider line becomes the bar, so it is always visible in the sticky header, independent of the header layout and quieter.
3. **A breadcrumb on the podcast and episode views** ([ADR-0014](./docs/adr/0014-breadcrumb-and-player-before-description.md)): one click back to any level; the required links all remain.
4. **The audio player before the description** ([ADR-0014](./docs/adr/0014-breadcrumb-and-player-before-description.md)): listening is the main task, and long show notes would push a player placed after them below the fold.
5. **200 episodes per lookup instead of 20, and no CORS proxy** ([ADR-0010](./docs/adr/0010-two-tier-cache-and-hooks-layer.md)): the list shows more of each podcast, and Apple's CORS headers make allorigins unnecessary.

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
| [0012](./docs/adr/0012-top-progress-bar-for-navigation.md) | A progress bar for navigation, a deliberate deviation from "upper right corner of the page" |
| [0013](./docs/adr/0013-violet-accent-sticky-header-and-squarer-controls.md) | Violet accent, a sticky header with a bottom progress bar, and squarer controls |
| [0014](./docs/adr/0014-breadcrumb-and-player-before-description.md) | A breadcrumb, and the audio player before the description |

## Known limits

- A podcast's episode list is capped at the 200 most recent episodes Apple's lookup returns; older episodes show "Episode not found." on a deep link.
- The progress bar follows link clicks only; browser back and forward do not show it.
- The feed's artwork is at most 170 px wide, so it looks slightly soft at about 200 px.
- `preload="metadata"` makes the browser contact the podcast's audio host when an episode opens, so that host sees the visitor's IP address.
- Desktop Chrome is the target; the layout is also responsive.

## How it was built

Spec-driven development: each step has a spec in [`docs/specs/`](./docs/specs/README.md), and requirements carry IDs that tests cite. The repository started from [web-app-sdd-template](https://github.com/vicenteopaso/web-app-sdd-template) and was adapted to the challenge. Work happened in tagged steps, one pull request per step, with conventional commits. Read [`docs/SDD_GUIDE.md`](./docs/SDD_GUIDE.md) for the workflow and [`AGENTS.md`](./AGENTS.md) for the AI-agent rules.

## Quality gates

| Command | What it does |
| ------- | ------------ |
| `pnpm lint` | ESLint, zero warnings; also enforces the layer boundaries, `no-console`, `react/no-danger` and `NavLink` |
| `pnpm typecheck` | TypeScript in strict mode |
| `pnpm format` | Prettier |
| `pnpm test` / `pnpm coverage` | Vitest and Testing Library; coverage thresholds |
| `pnpm test:e2e` | Playwright on Desktop Chrome against the production build |
| `pnpm test:a11y` | axe audit (WCAG 2.1 AA) against the production build |
| `pnpm verify` | lint, typecheck, coverage, build and e2e: what CI runs |

First-time Playwright setup: `pnpm exec playwright install chromium`.

Governance checks:

```bash
node scripts/check-sdd-refs.mjs
node scripts/check-doc-links.mjs
node scripts/scan-secrets.mjs
```

The full documentation map is in [`docs/README.md`](./docs/README.md).

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md). Security reports: [`SECURITY.md`](./SECURITY.md). Support: [`SUPPORT.md`](./SUPPORT.md).

## License

[MIT](./LICENSE)
