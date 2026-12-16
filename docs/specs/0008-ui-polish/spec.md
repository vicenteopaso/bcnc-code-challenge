# SPEC-0008: UI polish

| Field   | Value                                                     |
| ------- | --------------------------------------------------------- |
| Status  | implemented                                                     |
| Tier    | 2                                                         |
| Owner   | @vicenteopaso                                             |
| Created | 2026-12-16                                                |
| Related | ADR-0013, ADR-0011, ADR-0012, step v0.9.0                 |

## 1. Problem

Review feedback on the running app: the accent colour is a default blue, the filter input is a dated pill, the header and loading bar scroll out of view, and long podcast descriptions overflow the sidebar because Apple's text uses non-breaking spaces, which cannot wrap.

## 2. Goals and non-goals

**Goals**

- A distinctive accent colour, applied through the existing role tokens.
- A sticky, compact header with a more prominent progress bar on its bottom edge, visible at any scroll position.
- A squarer filter input.
- Descriptions and titles from Apple wrap correctly; nothing overflows the sidebar.

**Non-goals**

- New features or layout changes beyond these.
- Dark theme, new fonts, or other palette changes.

## 3. User stories

| ID    | Priority | Story                                                                          |
| ----- | -------- | ------------------------------------------------------------------------------ |
| US-01 | P1       | As a listener, I want to see that a page is loading even after I scrolled.     |
| US-02 | P1       | As a listener, I want to read a podcast's description without it overflowing.  |
| US-03 | P2       | As a visitor, I want the interface to look modern and distinctive.             |

## 4. Requirements

- REQ-0008-01: `--color-accent` and `--color-focus` MUST be `#5b35f2` and MUST keep at least 4.5:1 contrast against `--color-bg` and `--color-surface`; hover MUST use a darker shade from a token.
- REQ-0008-02: The header MUST be `position: sticky` at the top, with its height in a `--header-height` token.
- REQ-0008-03: The navigation bar MUST be the header's bottom divider and always present (a 1px line while idle), MUST thicken to 3px with a sweeping accent segment while a navigation is pending, and MUST be inside the viewport at any scroll position.
- REQ-0008-04: The podcast sidebar's sticky offset MUST include the header height, and the document MUST set `scroll-padding-top` to the header height.
- REQ-0008-05: The filter input MUST use `--radius-sm`, not the full radius, and keep a visible focus indicator.
- REQ-0008-06: Non-breaking spaces (U+00A0 and `&nbsp;`) in podcast summaries, episode titles and episode descriptions MUST be replaced with normal spaces before display, and long unbroken strings MUST wrap inside the sidebar.
- REQ-0008-07: No hard-coded colour values MUST remain outside `styles/tokens.css`.

## 5. Acceptance criteria

- AC-0008-01 (REQ-0008-03): Given a scrolled podcast page and a held navigation, then the bar is visible within the viewport.
- AC-0008-02 (REQ-0008-04): Given a scrolled page, then the sidebar's top edge is at or below the header's bottom edge.
- AC-0008-03 (REQ-0008-06): Given a description of words joined by U+00A0, then it wraps within the sidebar width, with no horizontal overflow.
- AC-0008-04 (REQ-0008-01): axe reports no violations on any view.

## 6. Cross-cutting concerns

- **Accessibility:** contrast computed (violet 6.49:1 on white, 5.96:1 on surface); `scroll-padding-top` keeps focused elements out from under the sticky header; reduced motion keeps a static bar.
- **Security:** none; the sanitizer's allow-list is unchanged, only whitespace is normalized.
- **Performance:** the blur uses `backdrop-filter`, with a solid fallback.
- **Privacy / i18n / SEO:** N/A.

## 7. Open questions

None. Decided: electric violet (owner delegated the choice); header always visible; bar kept in the accent colour.

## 8. Matrix updates

None to the SPEC-0001 matrix rows; the progress bar placement changes within the existing deviation ([ADR-0012](../../adr/0012-top-progress-bar-for-navigation.md), amended by [ADR-0013](../../adr/0013-violet-accent-sticky-header-and-squarer-controls.md)).

## 9. References

- Owner review feedback, 2026-12-16
