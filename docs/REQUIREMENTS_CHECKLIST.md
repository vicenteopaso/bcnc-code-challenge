# Requirements checklist

Every requirement of the challenge statement ("Challenge") and the BCNC grading guide ("Guide", numbered items), with its status and where to verify it. The source of the rows is the [SPEC-0001 coverage matrix](./specs/0001-project-scaffold/spec.md). Statuses: **Done**, **Deviation** (intentional, with an ADR), **Not needed** (with the reason).

Run `pnpm verify` to re-check what is automated; the e2e and a11y suites need `pnpm exec playwright install chromium` once.

## Product

| Requirement | Status | Delivered in | Evidence |
| ----------- | ------ | ------------ | -------- |
| Three views with clean URLs (`/`, `/podcast/{id}`, `/podcast/{id}/episode/{id}`), no hash | Done | Steps 3–6 | `app/page.tsx`, `app/podcast/[podcastId]/page.tsx`, `app/podcast/[podcastId]/episode/[episodeId]/page.tsx`; `e2e/navigation.spec.ts` |
| SPA: navigating never reloads the document | Done | Steps 3–6 | `e2e/navigation.spec.ts`, `e2e/podcast-view.spec.ts` |
| Top 100 podcasts from Apple | Done | Step 3–4 | `lib/infra/itunes-client.ts`, `app/HomeView.tsx`; `e2e/home.spec.ts` |
| Filter by title and author, instant, with a counter | Done | Step 4 | `lib/podcasts/filter.ts`, `app/components/FilterBar.tsx`; `e2e/home-filter.spec.ts` |
| Podcast view: sidebar, episode count, episodes with title, date and duration | Done | Step 5 | `app/podcast/[podcastId]/PodcastView.tsx`, `app/components/EpisodeTable.tsx`; `e2e/podcast-view.spec.ts` |
| Episode view: sidebar links back, sanitized HTML description, native audio player | Done | Step 6 | `app/podcast/[podcastId]/episode/[episodeId]/EpisodeView.tsx`, `lib/sanitize-html.ts`; `e2e/episode-view.spec.ts` (hostile description) |
| Header: title links home | Done | Step 7 | `app/components/Header.tsx`; `e2e/navigation-indicator.spec.ts` |
| Loading indicator in the header while navigating | **Deviation** | Step 7 | A top progress bar instead of the upper right corner, by owner decision: [ADR-0012](./adr/0012-top-progress-bar-for-navigation.md); `e2e/navigation-indicator.spec.ts` |
| Cache in the client, refetch only after one day (list and podcast detail) (Guide 14) | Done | Step 3 | `lib/cache-policy.ts`, `lib/infra/storage-cache.ts`, `app/hooks/use-cached-resource.ts`; [ADR-0010](./adr/0010-two-tier-cache-and-hooks-layer.md); `e2e/cache.spec.ts` |
| allorigins proxy for CORS | Not needed | Step 3 | The iTunes API sends CORS headers, so the browser calls Apple directly ([ADR-0010](./adr/0010-two-tier-cache-and-hooks-layer.md)) |
| Desktop Chrome only | Done | All | e2e run on Chromium (`playwright.config.ts`); a narrow-width layout is also tested |
| Design fidelity to the mockups (Guide 15) | **Deviation** | Steps 4–7 | Own minimalist design language, by owner decision: [ADR-0011](./adr/0011-minimalist-visual-design-language.md) |

## Engineering

| Requirement | Status | Delivered in | Evidence |
| ----------- | ------ | ------------ | -------- |
| Dev mode unminified, production minified; README explains both (Guide 16) | Done | Step 2, 8 | `pnpm dev` / `pnpm build && pnpm start`; README "Run it" |
| Errors only in the console with message and trace; clean console (Guide 5) | Done | Step 2 on | `lib/error-logging.ts`; lint `no-console` ([ADR-0006](./adr/0006-log-errors-to-the-browser-console.md)); `e2e/home.spec.ts` asserts a clean console; live-API browser checks each step found no console errors |
| Public repo, tags per step, conventional commits and branches (Guide 7) | Done | All | Tags `v0.1.0`–`v0.8.0`, merge commits ([ADR-0007](./adr/0007-merge-commits-and-a-tag-per-step.md)) |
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
| Requirements met exactly (Guide 17, 20) | Done | Step 8 | This checklist; the only departures are the two Deviations above |

## Beyond the brief

| Item | Where |
| ---- | ----- |
| Accessibility audit (axe, WCAG 2.1 AA) on all three views | `e2e/views.a11y.ts` |
| Safe rendering of untrusted episode HTML | `lib/sanitize-html.ts`, `app/components/SafeHtml.tsx`; [ADR-0009](./adr/0009-sanitize-episode-html-in-one-helper.md) |
| Spec-driven workflow with traceable requirement IDs | [`docs/specs/`](./specs/README.md), `scripts/check-sdd-refs.mjs` |
