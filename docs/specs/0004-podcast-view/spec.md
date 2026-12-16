# SPEC-0004: Podcast view with sidebar and episode list

| Field   | Value                                                          |
| ------- | -------------------------------------------------------------- |
| Status  | implemented                                                          |
| Tier    | 2                                                              |
| Owner   | @vicenteopaso                                                  |
| Created | 2026-12-16                                                     |
| Related | ADR-0010, ADR-0011, SPEC-0002, SPEC-0003, step v0.5.0          |

## 1. Problem

`/podcast/{id}` shows an unstyled list. The challenge requires a designed detail view: a sidebar with the podcast's artwork, title, author and description, the number of episodes, and a table of episodes with title (a link), date and duration.

## 2. Goals and non-goals

**Goals**

- A responsive, minimalist podcast view in the language of [ADR-0011](../../adr/0011-minimalist-visual-design-language.md).
- A reusable `PodcastSidebar` for step 6.
- Deep links to podcasts outside the top 100 render a full sidebar.

**Non-goals**

- The episode view, HTML sanitizing and the audio player (step 6); the navigation indicator (step 7).
- Showing episodes beyond the 200 the API returns.

## 3. User stories

| ID    | Priority | Story                                                                              |
| ----- | -------- | ---------------------------------------------------------------------------------- |
| US-01 | P1       | As a listener, I want to see what a podcast is about so that I can decide to listen. |
| US-02 | P1       | As a listener, I want a table of episodes with date and duration so that I can pick one. |
| US-03 | P2       | As a listener, I want to open a podcast link directly even if it is not in the top 100. |

## 4. Requirements

- REQ-0004-01: `PodcastSidebar` MUST show the artwork, title, author and description; with an `href` it MUST make the artwork and title a link.
- REQ-0004-02: The view MUST show a heading "Episodes: N" using the podcast's total episode count.
- REQ-0004-03: Episodes MUST render in a `<table>` with Title, Date and Duration column headers; each title MUST link to `/podcast/{id}/episode/{episodeId}`.
- REQ-0004-04: When the total exceeds the rows shown, the view MUST say "Showing the {n} most recent."
- REQ-0004-05: While the detail loads, the view MUST show "Loading episodes…" in a status region; when there are none, "No episodes available."
- REQ-0004-06: The podcast detail MUST include `title`, `author` and `image` from the lookup response, and the sidebar MUST fall back to them when the catalog has no entry; the cache key MUST move to `v2`.
- REQ-0004-07: The layout MUST be two columns on wide screens (sticky sidebar) and one column on narrow screens, with no horizontal scroll.
- REQ-0004-08: Following an episode link MUST NOT reload the document.
- REQ-0004-09: Styling MUST use only tokens; text contrast ≥ 4.5:1; motion honors `prefers-reduced-motion`.
- REQ-0004-10: All artwork MUST use `next/image`; `images.remotePatterns` MUST allow only Apple's image CDN (`*.mzstatic.com/image/**`), plus the fixture server's `/art/**` and `dangerouslyAllowLocalIP` only when `ITUNES_API_BASE_URL` is set at build time (e2e).
- REQ-0004-11: The podcast view MUST show a breadcrumb "Podcasts › {title}" whose first item links to `/`; the last item MUST be marked `aria-current="page"`. The component is reusable for the episode view.

## 5. Acceptance criteria

- AC-0004-01 (REQ-0004-02, -03): Given a podcast with 66 episodes, then "Episodes: 66" and a table row per loaded episode appear, each with a link, a `d/m/yyyy` date and an `m:ss` duration.
- AC-0004-02 (REQ-0004-04): Given a total of 788 and 200 rows, then "Showing the 200 most recent." appears.
- AC-0004-03 (REQ-0004-06): Given a podcast absent from the catalog, then the sidebar shows the title, author and artwork from the detail.
- AC-0004-04 (REQ-0004-05): Given no detail yet, then "Loading episodes…" is announced; given zero episodes, then "No episodes available."
- AC-0004-05 (REQ-0004-07, -08): At 375px there is one column and no horizontal scroll; at 1280px the sidebar sits beside the table; clicking an episode keeps a `window` marker.
- AC-0004-06 (REQ-0004-09): axe finds no violations on the podcast view.
- AC-0004-07 (REQ-0004-10): Given the home view, then every artwork loads through `/_next/image` with a non-zero natural width.
- AC-0004-08 (REQ-0004-11): Given the podcast view reached from the list, when I follow "Podcasts", then the list opens and a `window` marker survives.

## 6. Cross-cutting concerns

- **Accessibility:** one `h1` (podcast title), a captioned semantic table with `scope="col"` headers, link text is the episode title, loading and empty states in `role="status"`.
- **Security:** artwork and text come from schema-validated data; no HTML is rendered (the description is plain text).
- **Privacy:** no new external service; artwork is fetched by the Next.js image optimizer from Apple's CDN, so the server (not the browser) requests it.
- **Performance:** at most 200 rows rendered; artwork has explicit dimensions.
- **Error states:** a failed detail load is logged by the hook (SPEC-0002) and the view shows the empty state.
- **i18n / localization:** N/A. **SEO:** the table is server-rendered.

## 7. Open questions

None. Decided: extend the detail with title, author and image (cache `v2`); show the 200-episode note; the description stays plain text; `next/image` replaces `<img>`; a breadcrumb gives a way back (added in review).

## 8. Matrix updates

Changes to the [SPEC-0001 coverage matrix](../0001-project-scaffold/spec.md):

| Requirement                                      | Now                                   |
| ------------------------------------------------ | ------------------------------------- |
| Podcast sidebar and episode list (title, date, duration, count) | **This step** (REQ-0004-01 to -05) |

## 9. References

- Challenge statement, "Detalle de un podcast"
- ADR-0010 (cache), ADR-0011 (design language)
