# Plan: SPEC-0002 Data layer, one-day cache and routing skeleton

| Field  | Value                                                                         |
| ------ | ----------------------------------------------------------------------------- |
| Spec   | [spec.md](./spec.md)                                                          |
| ADR    | [ADR-0010](../../adr/0010-two-tier-cache-and-hooks-layer.md)                  |
| Status | implemented                                                                      |

## 1. Approach

Pure logic and schemas go in `lib/` (domain). The iTunes client and the `localStorage` adapter go in `lib/infra/`. Hooks and the catalog provider go in `app/hooks` and `app/providers` (new `state` layer). Pages fetch on the server and hand `initialData` to client containers that read it through the hooks. See ADR-0010.

## 2. Constitution check

| Invariant group           | Complies? | Notes                                                                 |
| ------------------------- | --------- | --------------------------------------------------------------------- |
| Governance (01–03, 16–18) | Yes       | Spec and ADR first; docs and `sdd.yaml` updated in the same PR        |
| Architecture (04–07)      | Yes       | New `state` layer is recorded in ADR-0010 and enforced by lint        |
| Security (08–10, 19)      | Yes       | Schema validation at every boundary; ids validated; errors via helper |
| Quality (12–14)           | Yes       | Tests per requirement; thresholds unchanged                           |

## 3. Design

- **Domain (`lib/podcasts/`):** `schemas.ts` (raw API and domain zod schemas, inferred types), `mappers.ts`, `filter.ts`, `format.ts`; `lib/cache-policy.ts` (`ONE_DAY_MS`, `isFresh`).
- **Infra (`lib/infra/`):** `itunes-client.ts` (`fetchTopPodcasts`, `fetchPodcastDetail`), `storage-cache.ts` (`readCacheEntry`, `writeCacheEntry`).
- **State (`app/hooks`, `app/providers`):** `useCachedResource`, `useTopPodcasts`, `usePodcastDetail`; `CatalogProvider`, `useCatalog`.
- **Routes (`app/`):** `server-data.ts` (server loaders that catch and log), `HomeView`, `podcast/[podcastId]/page.tsx` and `PodcastView`, `.../episode/[episodeId]/page.tsx` and `EpisodeView`; root layout fetches the list and mounts the provider.
- **E2E:** `e2e/fixtures/` (fixture JSON and `server.mjs`), `playwright.config.ts` starts the fixture server and `next start` with `ITUNES_API_BASE_URL`.

## 4. Testing strategy

| Requirement | Unit | Component | E2E |
| ----------- | ---- | --------- | --- |
| REQ-0002-01 | x    |           |     |
| REQ-0002-02 | x    |           |     |
| REQ-0002-03 | x    |           | x   |
| REQ-0002-04 | x    |           |     |
| REQ-0002-05 | x    |           | x   |
| REQ-0002-06 |      | x         |     |
| REQ-0002-07 | x    |           |     |
| REQ-0002-08 |      | x         | x   |
| REQ-0002-09 |      |           | x   |

## 5. Risks and mitigations

| Risk                                          | Likelihood | Impact | Mitigation                                                       |
| --------------------------------------------- | ---------- | ------ | ---------------------------------------------------------------- |
| Apple changes the response shape              | Low        | Medium | Schema validation fails loudly in the console; fixtures document the shape |
| React hook lint rules reject effect patterns  | Medium     | Low    | Restructure the hook; never disable the rule                     |
| Clock control in e2e behaves differently      | Medium     | Low    | Use Playwright's clock API; fall back to seeding `fetchedAt`     |

## 6. Rollout and rollback

Merge with a merge commit; revert the merge to roll back. Tag `v0.3.0` only on explicit approval.

## 7. Documentation to update

- [x] `sdd.yaml` (`state` layer, external services), `docs/ARCHITECTURE.md`
- [x] `docs/CONFIGURATION.md` and `.env.example` (`ITUNES_API_BASE_URL`)
- [x] SPEC-0001 matrix row for the proxy; `CHANGELOG.md`; ADR index
