# ADR-0004: Next.js App Router with server rendering and client-side navigation

|                |                                                                     |
| -------------- | ------------------------------------------------------------------- |
| **Status**     | Accepted                                                            |
| **Date**       | 2026-12-16                                                          |
| **Deciders**   | Vicente Opaso                                                       |
| **Area**       | Frontend architecture                                               |
| **Related**    | BCNC grading guide (item 19: SSR bonus), Inditex challenge statement |

## Context and problem statement

The challenge asks for a React single-page application: three views with clean URLs (no hash), where moving between views never reloads the page. The BCNC grading guide lists server-side rendering as an optional improvement and names Next.js as an accepted way to do it. The template already defaults to Next.js App Router. We need a stack that meets the SPA requirement and earns the SSR bonus without fighting the template.

## Decision drivers

- Must behave as an SPA: in-browser navigation, clean URLs, loading indicator while navigating.
- SSR is an explicit bonus in the grading guide.
- React with full TypeScript; state through the Context API; custom hooks.
- Separate unminified development mode and minified production mode.
- One-day delivery: stay close to the template defaults.

## Considered options

1. **Next.js App Router** with server-rendered first load and `next/link` client-side transitions.
2. **Client-only React with Vite** (or Webpack) and React Router.
3. **Next.js Pages Router.**

## Decision

**Chosen option:** "Next.js App Router", because it earns the SSR bonus, matches the template defaults, and keeps SPA behavior: the first request is server-rendered, and every later navigation runs in the browser through `next/link` and the router without a full reload.

Rules that follow from it:

- Pages fetch their data in server components for the first render. Interactive parts (filter, audio player, navigation indicator) are client components.
- Shared client state (for example, the navigation loading flag) lives in React Context providers mounted in the root layout. No external state library.
- `next dev` serves unminified assets with source maps; `next build` + `next start` serves minified production assets. The README documents both modes.

### Consequences

**Positive**

- Fast first paint and real HTML for each URL; SPA navigation afterwards.
- Routing, code splitting, and dev/prod builds come with the framework.

**Negative**

- Two runtimes (server and browser) to reason about; anything that touches `window` or `localStorage` must run only in client components.
- The client-side one-day cache the challenge requires has to work alongside server rendering. This gets its own ADR with the data-layer spec.

**Neutral / to monitor**

- The layer contract in `sdd.yaml` (`app/api`, `lib/infra`) was written for a server app with secrets. It is redefined in the scaffold step.

## Validation

- E2E test: navigating between the three views does not trigger a document reload.
- `pnpm build` output is minified; `pnpm dev` is not.

## Pros and cons of the options

### Client-only React (Vite or Webpack)

- Good: simplest mental model; the client cache is trivial.
- Bad: no SSR bonus; moves away from the template defaults.

### Next.js Pages Router

- Good: mature, simple data fetching.
- Bad: legacy path; the template and docs assume App Router.

## Follow-ups

- [x] `sdd.yaml` `stack` updated
- [ ] Redefine layers in `sdd.yaml` and `docs/ARCHITECTURE.md` in the scaffold PR
- [ ] Caching ADR with the data-layer spec
