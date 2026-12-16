# Requirements checklist

Every requirement of the challenge statement ("Challenge") and the BCNC grading guide ("Guide", numbered items), with its status and where to verify it. The source of the rows is the [SPEC-0001 coverage matrix](./specs/0001-project-scaffold/spec.md). Statuses: **Done**, **Deviation** (intentional, with an ADR), **Not needed** (with the reason). Every deviation and extension is also summarised in [Deliberate deviations and extensions](#deliberate-deviations-and-extensions).

Run `pnpm verify` to re-check what is automated; the e2e and a11y suites need `pnpm exec playwright install chromium` once.

## Product

| Requirement | Status | Delivered in | Evidence |
| ----------- | ------ | ------------ | -------- |
| Three views with clean URLs (`/`, `/podcast/{id}`, `/podcast/{id}/episode/{id}`), no hash | Done | Steps 3–6 | `app/page.tsx`, `app/podcast/[podcastId]/page.tsx`, `app/podcast/[podcastId]/episode/[episodeId]/page.tsx`; `e2e/navigation.spec.ts` |
| SPA: navigating never reloads the document | Done | Steps 3–6 | `e2e/navigation.spec.ts`, `e2e/podcast-view.spec.ts` |
| Top 100 podcasts from Apple | Done | Step 3–4 | `lib/infra/itunes-client.ts`, `app/HomeView.tsx`; `e2e/home.spec.ts` |
| Filter by title and author, instant, with a counter | Done | Step 4, 10 | `lib/podcasts/filter.ts`, `app/components/FilterBar.tsx` (count badge, SPEC-0009); `e2e/home-filter.spec.ts`, `e2e/challenge-fidelity.spec.ts` |
| Cards show title and "Author: …" | Done | Step 4, 10 | `app/components/PodcastCard.tsx`; `e2e/challenge-fidelity.spec.ts` |
| Podcast view: sidebar, episode count, episodes with title, date and duration | Done | Step 5 | `app/podcast/[podcastId]/PodcastView.tsx`, `app/components/EpisodeTable.tsx`; `e2e/podcast-view.spec.ts`. The count is Apple's `trackCount`; the table lists up to 200 episodes ([ADR-0010](./adr/0010-two-tier-cache-and-hooks-layer.md)) |
| Episode view: sidebar image, title and author link to the podcast | Done | Step 6, fixed in step 10 | Until `v0.9.0` the author was not a link; `app/components/PodcastSidebar.tsx` ([SPEC-0009](./specs/0009-challenge-fidelity-fixes/spec.md)); `e2e/challenge-fidelity.spec.ts` |
| Episode view: title, HTML description rendered (not escaped), native audio player | Done | Step 6, 10 | `app/podcast/[podcastId]/episode/[episodeId]/EpisodeView.tsx`, `lib/sanitize-html.ts`; plain-text descriptions keep their paragraphs (SPEC-0009); `e2e/episode-view.spec.ts` (hostile description), `e2e/challenge-fidelity.spec.ts` |
| Header: title links home | Done | Step 7 | `app/components/Header.tsx`; `e2e/navigation-indicator.spec.ts` |
| Visual indicator in the upper right corner of the page while a client navigation is in progress | **Deviation** | Step 7, 9 | A full-width progress bar on the sticky header's bottom edge instead of a corner indicator, by owner decision: [ADR-0012](./adr/0012-top-progress-bar-for-navigation.md), [ADR-0013](./adr/0013-violet-accent-sticky-header-and-squarer-controls.md); `e2e/navigation-indicator.spec.ts`, `e2e/ui-polish.spec.ts` |
| Cache in the client, refetch only after one day (list and podcast detail) (Guide 14) | Done | Step 3, 10 | `lib/cache-policy.ts`, `lib/infra/storage-cache.ts`, `app/hooks/use-cached-resource.ts`; [ADR-0010](./adr/0010-two-tier-cache-and-hooks-layer.md); `e2e/cache.spec.ts`; entries of older key versions are removed (`e2e/challenge-fidelity.spec.ts`) |
| allorigins proxy for CORS | Not needed | Step 3 | The iTunes API sends CORS headers, so the browser calls Apple directly ([ADR-0010](./adr/0010-two-tier-cache-and-hooks-layer.md)) |
| Desktop Chrome only | Done | All | e2e run on Chromium (`playwright.config.ts`); a narrow-width layout is also tested |
| Design fidelity to the mockups (Guide 15) | **Deviation** | Steps 4–7, 10 | Own minimalist design language, by owner decision: [ADR-0011](./adr/0011-minimalist-visual-design-language.md); breadcrumb and player order: [ADR-0014](./adr/0014-breadcrumb-and-player-before-description.md). The mockups' content is kept, including the "Author:" prefix and the count badge (SPEC-0009) |

## Engineering

| Requirement | Status | Delivered in | Evidence |
| ----------- | ------ | ------------ | -------- |
| Dev mode unminified, production minified; README explains both (Guide 16) | Done | Step 2, 8 | `pnpm dev` / `pnpm build && pnpm start`; README "Run it" |
| Errors only in the console with message and trace; clean console (Guide 5) | Done | Step 2 on | `lib/error-logging.ts`; lint `no-console` ([ADR-0006](./adr/0006-log-errors-to-the-browser-console.md)); `e2e/home.spec.ts` asserts a clean console; live-API browser checks each step found no console errors |
| Public repo, tags per step, conventional commits and branches (Guide 7) | Done | All | Tags `v0.0.0` (template clone) to `v0.10.0`, one per step, merge commits ([ADR-0007](./adr/0007-merge-commits-and-a-tag-per-step.md)) |
| README: technologies, architecture, patterns, test examples, design decisions, cache strategy (Guide 1, 4, 9, 14) | Done | Step 8 | [README](../README.md) |
| Readable, SOLID code (Guide 2) | Done | All | Small single-purpose modules per layer; reviewed per PR |
| Zero lint alerts and a formatter (Guide 3) | Done | Step 2 | `pnpm lint` (`--max-warnings 0`), `pnpm format:check` |
| Layered, modular architecture (Guide 4, 9) | Done | Step 2 on | Layer boundaries enforced in `eslint.config.mjs`; [Architecture](./ARCHITECTURE.md) |
| Responsive hand-written CSS with variables (Guide 6, 19) | Done | Steps 2–7 | `styles/tokens.css`, CSS modules; [ADR-0005](./adr/0005-hand-written-css-without-tailwind.md); narrow-layout e2e tests |
| Tests pass (Guide 8) | Done | All | `pnpm test` (Vitest), `pnpm test:e2e`, `pnpm test:a11y` |
| Webpack-class bundler (Guide 10) | Done | Step 2 | Next.js (Turbopack) |
| Custom hooks (Guide 11) | Done | Steps 3–7 | `app/hooks/` (`useCachedResource`, `useTopPodcasts`, `usePodcastDetail`, `usePodcastSidebarData`, `useNavigationPending`) |
| Full TypeScript typing (Guide 12) | Done | All | `strict` TypeScript, `pnpm typecheck`; `no-explicit-any` lint |
| Components from scratch, no UI libraries, Context API (Guide 13, 18) | Done | Steps 3–7 | `app/components/`, `app/providers/CatalogProvider.tsx`; dependencies are only `next`, `react`, `react-dom`, `zod`, `sanitize-html` |
| SSR (Guide 19) | Done | Steps 2–6 | The layout and routes load data on the server and pass `initialData`; [ADR-0004](./adr/0004-nextjs-ssr-with-client-side-navigation.md) |
| Deployment (Guide 19) | Done | Step 8 | Live at <https://bcnc.opa.so>, deployed from CI; smoke-tested on 2026-12-16 (see [Deployment](./DEPLOYMENT.md)) |
| Requirements met exactly (Guide 17, 20) | Done | Step 8, 10 | This checklist; every departure is listed below, each with its ADR. A production audit on 2026-12-16 found the missing author link, fixed in step 10 |

## Deliberate deviations and extensions

Every intentional difference from the challenge statement or its mockups, decided by the owner. None removes required content or behaviour.

| Difference | Challenge says | The app does | Why | Record |
| ---------- | -------------- | ------------ | --- | ------ |
| Navigation indicator | A visual indicator in the upper right corner of the page | A full-width bar on the sticky header's bottom edge | Easier to notice, independent of the header layout, visible at any scroll position | [ADR-0012](./adr/0012-top-progress-bar-for-navigation.md), [ADR-0013](./adr/0013-violet-accent-sticky-header-and-squarer-controls.md) |
| Visual design | The mockups' look | Own minimalist language (square artwork, no card frames, violet accent) | Owner's design direction | [ADR-0011](./adr/0011-minimalist-visual-design-language.md), [ADR-0013](./adr/0013-violet-accent-sticky-header-and-squarer-controls.md) |
| Breadcrumb | Not in the mockups | "Podcasts › {podcast} › {episode}" on the podcast and episode views | One click back to any level | [ADR-0014](./adr/0014-breadcrumb-and-player-before-description.md) |
| Player position | Mockup: title, description, player | Title, player, description | The player stays in view above long show notes | [ADR-0014](./adr/0014-breadcrumb-and-player-before-description.md) |
| Episode limit | Lookup URL with `limit=20` | `limit=200` (the API maximum); the count is `trackCount` | Lists more of each podcast; deep links to older episodes work more often | [ADR-0010](./adr/0010-two-tier-cache-and-hooks-layer.md) |
| CORS proxy | allorigins.win offered | Not used | Apple sends CORS headers | [ADR-0010](./adr/0010-two-tier-cache-and-hooks-layer.md) |
| Extension: server rendering | A client-side SPA | First request server-rendered, then client-side navigation only | Bonus item in the guide (SSR) | [ADR-0004](./adr/0004-nextjs-ssr-with-client-side-navigation.md) |
| Extension: home loading | Not specified | The bar also shows on the first home load until the first tile appears; tiles and rows animate in | No empty boxes on load | [SPEC-0008](./specs/0008-ui-polish/spec.md) |
| Known limit | Indicator on every client navigation | Browser back and forward do not show the bar | The bar follows link clicks | [README, Known limits](../README.md#known-limits) |

## Beyond the brief

| Item | Where |
| ---- | ----- |
| Accessibility audit (axe, WCAG 2.1 AA) on all three views | `e2e/views.a11y.ts` |
| Safe rendering of untrusted episode HTML | `lib/sanitize-html.ts`, `app/components/SafeHtml.tsx`; [ADR-0009](./adr/0009-sanitize-episode-html-in-one-helper.md) |
| Spec-driven workflow with traceable requirement IDs | [`docs/specs/`](./specs/README.md), `scripts/check-sdd-refs.mjs` |
