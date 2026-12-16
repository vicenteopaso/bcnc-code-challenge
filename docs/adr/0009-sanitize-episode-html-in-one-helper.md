# ADR-0009: Sanitize episode HTML in one helper

|                |                                                                     |
| -------------- | ------------------------------------------------------------------- |
| **Status**     | Accepted                                                            |
| **Date**       | 2026-12-16                                                          |
| **Deciders**   | Vicente Opaso                                                       |
| **Area**       | Security                                                            |
| **Related**    | CONSTITUTION-08, FP-04, `docs/SECURITY_POLICY.md`                  |

## Context and problem statement

The episode view must render the episode description as HTML, as it comes from the iTunes API. That text is third-party content, so rendering it raw is an XSS risk (FP-04). React only renders raw HTML through `dangerouslySetInnerHTML`, which the lint rule `react/no-danger` blocks. The page is server-rendered first (ADR-0004), so sanitizing must work on the server as well as in the browser.

## Decision drivers

- Challenge: render the description as HTML.
- CONSTITUTION-08 and FP-04: never render unsanitized HTML.
- Works in Node and the browser, without a DOM emulator.
- Exactly one place in the codebase that renders raw HTML.

## Considered options

1. **`sanitize-html` with a strict allow-list, wrapped in one helper and one component.**
2. **`isomorphic-dompurify`** (DOMPurify plus jsdom on the server).
3. **Strip all tags and render plain text.**

## Decision

**Chosen option:** "`sanitize-html` in one helper", because it runs the same on server and client without jsdom, and an allow-list keeps only formatting tags.

- `lib/sanitize-html.ts` exports `sanitizeHtml(html: string): string`. Allow-list: `p`, `br`, `strong`, `b`, `em`, `i`, `u`, `ul`, `ol`, `li`, `a` (`href` with `http`/`https`/`mailto` only; `rel="noopener noreferrer"` and `target="_blank"` added).
- A single component, `SafeHtml`, calls `sanitizeHtml` and renders with `dangerouslySetInnerHTML`. It carries the only `react/no-danger` exception in the codebase, with an inline justification that links this ADR.
- Adding the `sanitize-html` dependency is approved together with the scaffold PR.

### Consequences

**Positive**

- One audited path for raw HTML; easy to review and test.

**Negative**

- One extra dependency; the allow-list may drop some harmless formatting.

## Validation

- Unit tests: `<script>`, event-handler attributes, and `javascript:` links are removed; allowed tags survive.
- Lint: `react/no-danger` fails anywhere outside `SafeHtml`.

## Pros and cons of the options

### isomorphic-dompurify

- Good: DOMPurify is the reference sanitizer.
- Bad: pulls in jsdom on the server; heavier and slower.

### Plain text

- Good: no XSS surface at all.
- Bad: does not meet the challenge ("render the description as HTML").

## Follow-ups

- [x] `docs/FORBIDDEN_PATTERNS.md` FP-04 and `docs/SECURITY_POLICY.md` updated
- [x] Implement `sanitizeHtml` and `SafeHtml` with the episode view (SPEC-0005)
