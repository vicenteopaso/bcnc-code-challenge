# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/). Each challenge step is one tagged release ([ADR-0007](./docs/adr/0007-merge-commits-and-a-tag-per-step.md)).

## [Unreleased]

## [0.10.0] - 2026-12-16

### Fixed

- Episode view: the sidebar's author now links to the podcast together with the artwork and title, as the challenge requires ([SPEC-0009](./docs/specs/0009-challenge-fidelity-fixes/spec.md)).
- Plain-text episode descriptions keep their paragraphs (blank lines become paragraphs, single line breaks `br`) and long strings wrap inside the content column.

### Added

- Home cards show "Author: …" and the count is a badge with only the number, as in the challenge mockup; new token `--color-on-accent`.
- Cache entries of older key versions are removed from `localStorage` on load.
- [ADR-0014](./docs/adr/0014-breadcrumb-and-player-before-description.md): the breadcrumb and the player before the description, documented as deliberate UX decisions.
- A "Deliberate deviations and extensions" table in the requirements checklist.

### Changed

- ADR-0011 and ADR-0012 amended and their follow-ups ticked; ADR-0012 now quotes the statement exactly ("upper right corner of the page") and describes the bar as the header's bottom divider (ADR-0013). README and checklist wording updated, including the tag range.

## [0.9.0] - 2026-12-16

### Added

- UI polish ([SPEC-0008](./docs/specs/0008-ui-polish/spec.md), [ADR-0013](./docs/adr/0013-violet-accent-sticky-header-and-squarer-controls.md)): electric violet accent (`#5b35f2`) with hover and soft tokens; a sticky, compact header; the navigation bar is now the header's always-present divider, thickening and sweeping while a navigation is pending.
- Entrance animations: home tiles are revealed (4px rise and fade, 150ms) only once they are in view and their artwork has loaded, failed or taken 2 seconds, cascading 20ms apart through `lib/reveal-queue.ts` with the first reveal immediate; the navigation bar is active on the home page from the server-rendered first paint (before hydration) until the first tile is revealed; episode rows enter 15ms apart for the first 30 rows, each over 110ms. Both are off under `prefers-reduced-motion`, and tiles show without JavaScript.
- `normalizeSpaces`: Apple's non-breaking spaces are replaced with normal spaces in titles, authors and descriptions, and sidebar text wraps instead of overflowing.

### Changed

- The filter input uses a small radius instead of a full pill, with a soft focus halo; the `--radius-full` token was removed.
- The podcast and episode sidebars stick below the header; the document keeps focus targets clear of it (`scroll-padding-top`).
- Cache keys bumped to `podcaster:top-podcasts:v2` and `podcaster:podcast:<id>:v3` so entries cached before the text fix are ignored.

### Changed

- README and checklist link the live deployment, <https://bcnc.opa.so>; smoke test recorded.
- Deployment documented as CI-driven: Git-triggered Vercel builds are turned off and the Deploy workflow is enabled.

## [0.8.0] - 2026-12-16

### Added

- Full README: what it does, run in dev and production mode, technologies, architecture, patterns and hooks, cache strategy, tests with examples, design decisions, known limits ([SPEC-0007](./docs/specs/0007-final-readme-and-deployment/spec.md)).
- [Requirements checklist](./docs/REQUIREMENTS_CHECKLIST.md): every challenge and guide item with status and evidence; the two deliberate deviations are marked.
- Vercel first-time setup path in `docs/DEPLOYMENT.md` (CI-driven deploys through `deploy.yml`).

### Changed

- `.env.example` and `docs/CONFIGURATION.md` list only what the code reads (removed unused template variables).

## [0.7.0] - 2026-12-16

### Added

- Navigation indicator: a thin top progress bar in the header, with a polite "Loading page" status, shown while a link navigation is pending ([SPEC-0006](./docs/specs/0006-navigation-indicator/spec.md)).
- `NavLink` (the single link component), a pending-navigation store in `lib/navigation-status.ts` and the `useNavigationPending` hook.
- Lint rule: `next/link` can only be imported by `NavLink`.

### Changed

- **Intentional deviation from the challenge text:** a top progress bar instead of an indicator in the upper right corner, decided by the owner ([ADR-0012](./docs/adr/0012-top-progress-bar-for-navigation.md)).
- All internal links use `NavLink`; the header gained an `indicator` slot.

## [0.6.0] - 2026-12-16

### Added

- Episode view: breadcrumb, sidebar linking back to the podcast, title, date and duration, native audio player (`preload="metadata"`), and the description rendered as sanitized HTML ([SPEC-0005](./docs/specs/0005-episode-view/spec.md)).
- `sanitizeHtml` (allow-list, `sanitize-html`) and the single `SafeHtml` component ([ADR-0009](./docs/adr/0009-sanitize-episode-html-in-one-helper.md)); `usePodcastSidebarData` hook shared by the podcast and episode views.
- E2E: hostile description fixture, audio metadata check, not-found and navigation tests; fixture audio served by the fixture server.
- README status table, kept up to date every step.

### Changed

- The sidebar artwork is smaller on narrow screens.
- New dependencies: `sanitize-html` and `@types/sanitize-html` (approved in ADR-0009).

## [0.5.0] - 2026-12-16

### Added

- Podcast view: sidebar (artwork, title, author, description), "Episodes: N" count and an episode table with title link, date and duration ([SPEC-0004](./docs/specs/0004-podcast-view/spec.md)).
- `PodcastSidebar` and `EpisodeTable` components with docs and tests; loading, empty and "showing the most recent" states.
- Podcasts outside the top 100 render a full sidebar from the lookup response (`title`, `author`, `image`).

- `Breadcrumbs` component and a "Podcasts › {title}" trail on the podcast view, so there is a visible way back to the list.

### Changed

- Podcast artwork uses `next/image` (Apple's CDN allowed in `next.config.mjs`) instead of `<img>`; the e2e server now builds with the fixture URL so fixture artwork can be optimized.
- The podcast detail cache key moved to `podcaster:podcast:<id>:v2`; old entries are ignored.

## [0.4.0] - 2026-12-16

### Added

- Home view: responsive card grid, instant filter by title and author, and a live counter ([SPEC-0003](./docs/specs/0003-home-view/spec.md)).
- `PodcastCard` and `FilterBar` components; component, end-to-end and axe tests; fixture artwork served by the e2e fixture server.
- ADR-0011: minimalist visual design language.

### Changed

- Design tokens and header restyled to the minimalist language; the home heading is now "Top podcasts".
- Deliberate deviation from the challenge mockups' appearance (grading guide item 15), recorded in ADR-0011.

## [0.3.0] - 2026-12-16

### Added

- Data layer: zod-validated iTunes client (direct calls, 200-episode lookups, numeric-id check), `localStorage` cache adapter, pure helpers (`filterPodcasts`, `formatDuration`, `formatDate`, `isFresh`).
- Two-tier one-day cache ([ADR-0010](./docs/adr/0010-two-tier-cache-and-hooks-layer.md)): server data cache seeded into the browser cache by `useCachedResource`, with a browser fallback when the server fetch fails.
- Custom hooks (`useCachedResource`, `useTopPodcasts`, `usePodcastDetail`) and `CatalogProvider` Context.
- Routes `/`, `/podcast/{id}` and `/podcast/{id}/episode/{id}` rendering real data on the server (unstyled until steps 4-6); invalid ids return 404.
- E2E fixture server (`ITUNES_API_BASE_URL`), navigation, SSR and cache tests; axe audits all three views.
- SPEC-0002 and ADR-0010.

### Changed

- New `state` layer (`app/hooks`, `app/providers`) in `sdd.yaml`, `docs/ARCHITECTURE.md` and the lint boundaries.
- No CORS proxy: iTunes sends CORS headers, so `allorigins.win` is not used.

## [0.2.0] - 2026-12-16

### Added

- Next.js App Router app with strict TypeScript and pnpm: root layout, header (title links home), placeholder home view, and design tokens.
- `lib/error-logging.ts` (`logError`, `logWarning`): the only module allowed to write to the console (ADR-0006).
- ESLint at zero warnings (layer boundaries, `no-console`, `react/no-danger`), Prettier, and lint-staged.
- Vitest with Testing Library and coverage thresholds 80/80/75/80; Playwright e2e smoke test and axe accessibility audit; `pnpm verify`.
- SPEC-0001 with a coverage matrix mapping the challenge statement and grading guide to steps.

### Changed

- ADRs 0004–0009 are Accepted.
- `sdd.yaml` and `docs/ARCHITECTURE.md`: layers are ui, domain and infra (no `api` layer; there is no backend). `docs/ERROR_HANDLING.md` and `docs/TESTING.md` match.

## [0.1.0] - 2026-12-16

### Added

- ADRs 0004–0009: Next.js with SSR and client-side navigation, hand-written CSS, console error logging, merge commits with a tag per step, trimmed quality gates, and episode HTML sanitizing.
- CONSTITUTION-19: errors are logged to the browser console through one helper.

### Changed

- Template placeholders filled in for this project; contact points use GitHub instead of email.
- `sdd.yaml`: stack (no Tailwind; CSS Modules and custom properties; React Context; `sanitize-html`), external services, coverage thresholds 80/80/75/80, required checks without `lighthouse`.
- Merge strategy: merge commits instead of squash.

### Removed

- CONSTITUTION-11 and CONSTITUTION-15 retired.
- Lighthouse CI workflow and budgets, visual regression tests, dark theme, SEO guide, and the template setup guide.

## [0.0.0] - 2026-12-16

### Added

- Untouched clone of web-app-sdd-template.

[Unreleased]: https://github.com/vicenteopaso/bcnc-code-challenge/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/vicenteopaso/bcnc-code-challenge/compare/v0.0.0...v0.1.0
[0.0.0]: https://github.com/vicenteopaso/bcnc-code-challenge/releases/tag/v0.0.0
