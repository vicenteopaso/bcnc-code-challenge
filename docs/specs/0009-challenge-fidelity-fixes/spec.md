# SPEC-0009: Challenge fidelity fixes after the production audit

| Field   | Value                                                       |
| ------- | ----------------------------------------------------------- |
| Status  | implemented                                                 |
| Tier    | 1                                                           |
| Owner   | @vicenteopaso                                               |
| Created | 2026-12-16                                                  |
| Related | ADR-0014, ADR-0011, ADR-0012, ADR-0013, step v0.10.0        |

## 1. Problem

An audit of production (<https://bcnc.opa.so>, `v0.9.0`) against the challenge statement and the BCNC grading guide found:

- On the episode view, the sidebar author is plain text. The statement requires the image, the title **and** the author to link to the podcast view, yet the requirements checklist marked it as done.
- The home view lacks two details of the mockup that are cheap to match: the "Author:" prefix on each card and the count shown as a badge.
- Plain-text episode descriptions from Apple separate paragraphs with line breaks only; HTML collapses them into one block.
- Old cache entries (`…:v1`, `…:v2`) stay in `localStorage` after a cache-key bump.
- Documentation drifted: the README and ADR-0012 still call the indicator a "top" bar (ADR-0013 moved it to the header's bottom divider), ADR-0012 misquotes the statement ("corner of the header" instead of "of the page"), follow-ups are unticked, and the checklist's tag range is stale.
- Two intentional differences from the mockups (the breadcrumb, and the audio player above the description) were not recorded as decisions.

## 2. Goals and non-goals

**Goals**

- Meet the sidebar link requirement exactly.
- Match the mockup's "Author:" prefix and count badge.
- Keep paragraph breaks without letting any text overflow the sidebar or the content column.
- Clean up stale cache entries.
- Every intentional difference from the challenge documents is recorded in an ADR and listed in the requirements checklist.

**Non-goals**

- Following the mockups pixel by pixel (ADR-0011 stands).
- Moving the navigation indicator to the top-right corner (ADR-0012 stands).
- Showing the bar on browser back and forward (a known limit).

## 3. User stories

| ID    | Priority | Story                                                                                     |
| ----- | -------- | ----------------------------------------------------------------------------------------- |
| US-01 | P1       | As a listener on an episode, I want to click the podcast's author to go back to the podcast. |
| US-02 | P1       | As a reviewer, I want the app to meet every functional requirement of the statement.      |
| US-03 | P2       | As a listener, I want an episode description to keep its paragraphs.                      |
| US-04 | P2       | As a reviewer, I want every deliberate deviation explained in one place.                  |

## 4. Requirements

- REQ-0009-01: With an `href`, `PodcastSidebar` MUST render the artwork, the title and the author inside one link to that `href`; the link's accessible name MUST be "{title} {author}".
- REQ-0009-02: `PodcastCard` MUST show the author as "Author: {author}", and MUST omit the line when the author is empty.
- REQ-0009-03: `FilterBar` MUST show the count as a badge with only the number (`--color-on-accent` on `--color-accent`), while the `output` keeps the text "{n} podcasts" (or "1 podcast") for assistive technology.
- REQ-0009-04: A description with line breaks and no block markup (`p`, `br`, `div`, lists, headings, `blockquote`, `pre`) MUST be rendered with blank lines as paragraphs and single line breaks as `br`; descriptions with block markup MUST be unchanged. The result MUST still pass through the sanitizer, and long unbroken strings MUST wrap: no horizontal overflow of the sidebar, the content column or the page at 1280 px and 375 px.
- REQ-0009-05: On each page load the app MUST remove its own `localStorage` entries (prefix `podcaster:`) whose key is not a current cache key, and MUST NOT touch keys without that prefix.
- REQ-0009-06: Every intentional difference from the challenge statement or mockups MUST be recorded in an ADR and listed in `docs/REQUIREMENTS_CHECKLIST.md` with status **Deviation** or **Extension**.

## 5. Acceptance criteria

- AC-0009-01 (REQ-0009-01): Given the episode view, then the sidebar has one link to `/podcast/{id}` containing the image, title and author; clicking the author opens the podcast without a reload.
- AC-0009-02 (REQ-0009-02): Given the home view, then a card shows "Author: Ana".
- AC-0009-03 (REQ-0009-03): Given the home view with three podcasts, then the status text is "3 podcasts" and its rendered text is "3".
- AC-0009-04 (REQ-0009-04): Given a plain-text description with two paragraphs and a 180-character address, then it renders as paragraphs with one `br`, and nothing overflows at 1280 px or 375 px.
- AC-0009-05 (REQ-0009-05): Given `podcaster:top-podcasts:v1` and `podcaster:podcast:111:v2` in storage, when the home view loads, then only `podcaster:top-podcasts:v2` remains.
- AC-0009-06 (REQ-0009-06): The checklist lists every ADR-backed deviation, and `node scripts/check-doc-links.mjs` passes.

## 6. Cross-cutting concerns

- **Accessibility:** the sidebar link name reads "Title Author"; the badge contrast is 6.49:1; the count still announces "N podcasts"; axe on all views.
- **Security:** the paragraph helper only adds `p` and `br` before the unchanged sanitizer, so the allow-list and its tests still apply.
- **Performance / privacy / i18n / SEO:** N/A. Pruning reads key names only.

## 7. Open questions

None. Decided by the owner on 2026-12-16: fix the author link, the "Author:" prefix and the badge; document the breadcrumb and the player position as UX decisions; fix the paragraphs as long as nothing overflows the sidebar; update the docs and the cache cleanup.

## 8. Matrix updates

SPEC-0001 rows for the episode view and the design fidelity now cite this spec and [ADR-0014](../../adr/0014-breadcrumb-and-player-before-description.md).

## 9. References

- Challenge statement, "Detalle de un episodio", "Vista principal" and "Cabecera".
- BCNC grading guide, items 15, 17 and 20.
