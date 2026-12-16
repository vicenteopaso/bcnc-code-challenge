# SPEC-0005: Episode view with sanitized description and audio player

| Field   | Value                                                    |
| ------- | -------------------------------------------------------- |
| Status  | implemented                                                    |
| Tier    | 2                                                        |
| Owner   | @vicenteopaso                                            |
| Created | 2026-12-16                                               |
| Related | ADR-0006, ADR-0009, ADR-0011, SPEC-0004, step v0.6.0     |

## 1. Problem

`/podcast/{id}/episode/{id}` shows only a title and a link. The challenge requires the sidebar (linking back to the podcast), the episode title, its description rendered as HTML, and a native audio player.

## 2. Goals and non-goals

**Goals**

- A responsive, minimalist episode view in the language of [ADR-0011](../../adr/0011-minimalist-visual-design-language.md).
- Episode descriptions rendered as HTML only through the single sanitizer path of [ADR-0009](../../adr/0009-sanitize-episode-html-in-one-helper.md).

**Non-goals**

- A custom audio player, playback state shared between pages, and the navigation indicator (step 7).
- Resolving episodes beyond the 200 the lookup returns.

## 3. User stories

| ID    | Priority | Story                                                                           |
| ----- | -------- | ------------------------------------------------------------------------------- |
| US-01 | P1       | As a listener, I want to play an episode so that I can listen.                  |
| US-02 | P1       | As a listener, I want to read the episode description with its links and formatting. |
| US-03 | P1       | As a listener, I want to get back to the podcast or the list from the episode.  |
| US-04 | P1       | As a security-conscious owner, I want third-party HTML never to run scripts.    |

## 4. Requirements

- REQ-0005-01: The view MUST show a breadcrumb "Podcasts › {podcast} › {episode}"; the first two items MUST link, the last MUST be marked `aria-current="page"`.
- REQ-0005-02: The sidebar MUST be the shared `PodcastSidebar` with an `href` to `/podcast/{id}`.
- REQ-0005-03: The view MUST show the episode title as `h1` and a line with its date (`d/m/yyyy`) and duration (`m:ss`) when known.
- REQ-0005-04: The view MUST render a native `<audio controls preload="metadata">` with the episode URL; without a URL it MUST say "Audio not available."; a load error MUST be logged through `logError`.
- REQ-0005-05: `lib/sanitize-html.ts` MUST allow only `p`, `br`, `strong`, `b`, `em`, `i`, `u`, `ul`, `ol`, `li` and `a` (`href` with `http`, `https` or `mailto`; `rel="noopener noreferrer"` and `target="_blank"` added), removing scripts, event handlers and `javascript:` or `data:` URLs.
- REQ-0005-06: `SafeHtml` MUST be the only component that renders raw HTML, through `sanitizeHtml`; `react/no-danger` MUST still fail everywhere else.
- REQ-0005-07: When the episode is not among the loaded episodes, the view MUST say "Episode not found." with a link to the podcast.
- REQ-0005-08: The layout MUST be two columns on wide screens and one on narrow screens, with no horizontal scroll; the description MUST be limited to a readable line length.
- REQ-0005-09: Navigating to and from the episode MUST NOT reload the document.
- REQ-0005-10: Styling MUST use only tokens; text contrast ≥ 4.5:1; motion honors `prefers-reduced-motion`.

## 5. Acceptance criteria

- AC-0005-01 (REQ-0005-05): Given `<p>Hi</p><script>x()</script><img src=x onerror=y()><a href="javascript:z()">l</a>`, then the output has the paragraph, no script, no image, and no `javascript:` link.
- AC-0005-02 (REQ-0005-05): Given `<a href="https://example.com">l</a>`, then the link has `rel="noopener noreferrer"` and `target="_blank"`.
- AC-0005-03 (REQ-0005-04, -06): Given an episode whose description contains a script and an `onerror` image, then no script runs in the browser and the safe text renders.
- AC-0005-04 (REQ-0005-04): Given an episode with an audio URL, then an `<audio controls>` has that `src`; without one, "Audio not available." shows.
- AC-0005-05 (REQ-0005-01, -02, -09): Given the episode view, when I follow the sidebar or "Podcasts" in the breadcrumb, then the target opens and a `window` marker survives.
- AC-0005-06 (REQ-0005-07): Given an episode id not in the detail, then "Episode not found." shows.
- AC-0005-07 (REQ-0005-10): axe finds no violations on the episode view.

## 6. Cross-cutting concerns

- **Accessibility:** one `h1`; native audio controls are keyboard operable; breadcrumb marks the current page; description links are real links.
- **Security:** the description is third-party HTML. `sanitize-html` runs on server and client through one helper; `target="_blank"` links get `rel="noopener noreferrer"`; the player URL is used only as `audio src` (a non-http URL is dropped). The page makes no request to the audio host until the player loads metadata.
- **Privacy:** `preload="metadata"` makes the browser request the first bytes of the audio from the podcast's host when the view opens (the audio host sees the visitor's IP). Chosen for a faster start; recorded in `sdd.yaml` external services.
- **Performance:** metadata only, not the whole file; description is a few paragraphs.
- **Error states:** audio errors are logged via `logError`; the UI keeps the native control's own error display.
- **i18n / localization:** N/A. **SEO:** the description is server-rendered.

## 7. Open questions

None. Decided: `sanitize-html` (+ dev types) approved; `preload="metadata"` for a quicker start; an inline "Episode not found." message.

## 8. Matrix updates

Changes to the [SPEC-0001 coverage matrix](../0001-project-scaffold/spec.md):

| Requirement                                               | Now                                   |
| --------------------------------------------------------- | ------------------------------------- |
| Episode view: sidebar links, sanitized HTML description, native audio player | **This step** (REQ-0005-01 to -07) |

## 9. References

- Challenge statement, "Detalle de un episodio"
- ADR-0009 (sanitizer), ADR-0006 (error logging), ADR-0011 (design language)
