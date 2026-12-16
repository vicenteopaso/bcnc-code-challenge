# SPEC-0003: Home view with filter and counter

| Field   | Value                                                |
| ------- | ---------------------------------------------------- |
| Status  | implemented                                                |
| Tier    | 2                                                    |
| Owner   | @vicenteopaso                                        |
| Created | 2026-12-16                                           |
| Related | ADR-0005, ADR-0011, SPEC-0001, SPEC-0002, step v0.4.0 |

## 1. Problem

The home route lists podcasts as a plain bulleted list. The challenge requires a designed main view: the top 100 podcasts as cards, an instant filter by title and author, and a counter of the visible podcasts.

## 2. Goals and non-goals

**Goals**

- A minimalist, responsive card grid and a filter with a live counter, in the design language of [ADR-0011](../../adr/0011-minimalist-visual-design-language.md).
- Design tokens and the header restyled to that language.

**Non-goals**

- Podcast and episode views (steps 5–6) and the navigation indicator (step 7).
- Dark mode and URL-synced filter text.

## 3. User stories

| ID    | Priority | Story                                                                             |
| ----- | -------- | --------------------------------------------------------------------------------- |
| US-01 | P1       | As a listener, I want to see the top podcasts as cards so that I can browse.      |
| US-02 | P1       | As a listener, I want to filter by title or author and see results instantly.     |
| US-03 | P1       | As a listener, I want to see how many podcasts match my filter.                   |
| US-04 | P2       | As a keyboard or screen-reader user, I want the same ability without a mouse.     |

## 4. Requirements

- REQ-0003-01: Each podcast MUST render as a card with artwork, title and author; the title MUST be the only link (to `/podcast/{id}`), stretched over the whole card.
- REQ-0003-02: A labelled search input MUST filter the cards on every keystroke by title and author, case- and accent-insensitively, using `filterPodcasts`.
- REQ-0003-03: A counter next to the input MUST show the number of visible podcasts (100 when the filter is empty).
- REQ-0003-04: When no podcast matches, the view MUST say so in an `aria-live` region.
- REQ-0003-05: The grid MUST adapt from one column on narrow screens to four or more on wide screens without horizontal scrolling.
- REQ-0003-06: Artwork MUST use `next/image` (revised in SPEC-0004; Forbidden Patterns require the framework `Image`) with explicit dimensions, lazy loading below the fold and empty `alt` (the title is adjacent text); a podcast without artwork shows an empty placeholder.
- REQ-0003-07: Styling MUST use only tokens from `styles/tokens.css`; text colours MUST meet 4.5:1; transitions MUST be disabled under `prefers-reduced-motion`.
- REQ-0003-08: Following a card MUST NOT reload the document (kept from SPEC-0002).

## 5. Acceptance criteria

- AC-0003-01 (REQ-0003-02): Given the list, when I type "npr", then only podcasts whose title or author contains "npr" remain.
- AC-0003-02 (REQ-0003-03): Given 100 podcasts, then the counter reads 100; after filtering to 3, it reads 3.
- AC-0003-03 (REQ-0003-04): Given a filter with no match, then "No podcasts match" is announced and the grid is empty.
- AC-0003-04 (REQ-0003-01, -08): Given the grid, when I click a card, then the podcast route opens and a `window` marker survives.
- AC-0003-05 (REQ-0003-05): Given a 375px viewport, then there is one column and no horizontal scroll; given 1280px, then four or more columns.
- AC-0003-06 (REQ-0003-07): axe finds no violations on the home view.

## 6. Cross-cutting concerns

- **Accessibility:** `<input type="search">` with a visible or visually hidden `<label>`, link text is the podcast title, one `h1`, focus ring from tokens, counter exposed as text with `aria-live="polite"` for changes.
- **Security:** remote artwork URLs come from schema-validated API data and are used only as `img src`; no HTML is injected.
- **Privacy:** loading artwork from Apple's CDN is the only new external request (already an external service in `sdd.yaml`).
- **Performance:** lazy-load images below the fold; set width and height to avoid layout shift; filtering is a pure in-memory map over 100 items.
- **Error states:** none new; if the list is missing, the view renders the empty state and the error is already logged (SPEC-0002).
- **i18n / localization:** N/A. **SEO:** server-rendered list stays in the HTML.

## 7. Open questions

None. Decided: no new dependencies, `next/image` (first `<img>`, revised in step 5), counter shows the filtered count, design per ADR-0011.

## 8. Matrix updates

Changes to the [SPEC-0001 coverage matrix](../0001-project-scaffold/spec.md):

| Requirement                           | Now                                                                  |
| ------------------------------------- | -------------------------------------------------------------------- |
| Top 100 list, filter, instant filtering | **This step** (REQ-0003-01 to -04)                                   |
| Design fidelity to the mockups (Guide 15) | Deliberate deviation: own minimalist language ([ADR-0011](../../adr/0011-minimalist-visual-design-language.md)) |
| Responsive hand-written CSS           | Tokens and home layout **this step**; steps 5–7 reuse them           |

## 9. References

- Challenge statement, "Vista principal"
- BCNC grading guide, items 6, 15
