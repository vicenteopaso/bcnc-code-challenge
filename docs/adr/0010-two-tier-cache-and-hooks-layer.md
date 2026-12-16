# ADR-0010: Two-tier one-day cache and a hooks layer

|                |                                                                             |
| -------------- | --------------------------------------------------------------------------- |
| **Status**     | Accepted                                                                    |
| **Date**       | 2026-12-16                                                                  |
| **Deciders**   | Vicente Opaso                                                               |
| **Area**       | Data layer · Frontend architecture                                          |
| **Related**    | SPEC-0002, ADR-0004, BCNC grading guide (items 11, 14), challenge statement |

## Context and problem statement

The challenge requires the top-100 list and each podcast's detail to be stored in the browser and requested again only after more than one day. ADR-0004 also requires a server-rendered first load. A browser-only cache gives no server-rendered data; a server-only cache is not "stored in the client". The probe of the live APIs also showed that both iTunes endpoints send `access-control-allow-origin: *`, so no CORS proxy is needed, and that `allorigins.win` was down (HTTP 522). Hooks and providers need the infra layer, which `app/components` may not import, so they need a home in the layer contract.

## Decision drivers

- Challenge: client-side storage with a one-day freshness rule.
- ADR-0004: server-rendered first load, SPA navigation afterwards.
- Grading guide: custom hooks, Context API, a README that explains the cache strategy.
- Layer boundaries must stay enforceable by lint.
- One day of build time: no extra services.

## Considered options

1. **Two-tier:** server fetch with a one-day Next.js data cache for the first render, seeded into a one-day `localStorage` cache that hooks read first.
2. **Client-only fetching** with hooks and `localStorage`; the server renders a shell.
3. **Server-only caching** with the Next.js data cache.

## Decision

**Chosen option:** "Two-tier", because it is the only option that server-renders real data and also stores it in the client with the required one-day rule.

- **Server tier.** Pages call `lib/infra/itunes-client.ts` with `next: { revalidate: 86400 }` and pass the result to client components as `initialData`. A failed server fetch is logged and passes `undefined`.
- **Client tier.** `useCachedResource` reads `localStorage` first. A fresh entry (age at most one day) is used and nothing is requested. Otherwise it seeds the cache from `initialData`, or, when there is none (the server fetch failed), loads from the browser directly. Entries are `{ fetchedAt, data }`, validated by schema on read; corrupt entries are discarded.
- **Keys.** `podcaster:top-podcasts:v2` and `podcaster:podcast:<id>:v3`. The version suffix lets a schema or mapping change invalidate old entries; both were bumped when text normalisation was added (SPEC-0008), so entries cached before it, with non-breaking spaces, are ignored.
- **No proxy.** The browser and server call `itunes.apple.com` directly. `allorigins.win` is not used.
- **Episode limit.** The lookup requests 200 episodes, the API maximum; the challenge URL's `limit=20` would list fewer than the podcast has. "Episodes: N" shows `trackCount`, which can exceed the rows shown.
- **Layer.** A new `state` layer, `app/hooks` and `app/providers`, may import domain and infra and must not import UI. Route containers in `app/` compose UI, hooks and providers. `sdd.yaml` and lint enforce it.
- **Config.** One optional server-only variable, `ITUNES_API_BASE_URL`, points server fetches at a fixture server in end-to-end tests. Pages render per request (`dynamic = "force-dynamic"`) so the variable is read at runtime.

### Consequences

**Positive**

- Real HTML on first load, and the requirement is demonstrable in `localStorage` and in tests.
- If the server fetch fails, the browser still loads the data itself.

**Negative**

- Two caches to reason about. After a soft navigation the server may still re-render a page from its own data cache; the client cache governs what the browser requests from Apple.
- A cache seeded from server data is stamped with the time it was received, so data can be up to two days old in the worst case.

**Neutral / to monitor**

- If iTunes stops sending CORS headers, the infra client needs a proxy again; this ADR would be superseded.

## Validation

- Unit tests: `isFresh`, storage cache (fresh, stale, corrupt), hook (fresh cache, seed, fallback load, error).
- E2E: navigation never reloads the document; the cache is seeded after server render; with a failing server fetch the browser requests once, not again within a day, and again after a day.

## Pros and cons of the options

### Client-only fetching

- Good: simplest cache logic.
- Bad: no server-rendered data, which weakens the SSR bonus.

### Server-only caching

- Good: one cache.
- Bad: nothing is stored in the client, so the challenge requirement is not met.

## Follow-ups

- [x] `sdd.yaml`, `docs/ARCHITECTURE.md`, `docs/CONFIGURATION.md` and `.env.example` updated in the SPEC-0002 PR
- [ ] README cache section in step 8
