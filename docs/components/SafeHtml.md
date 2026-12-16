# SafeHtml

Renders third-party HTML (episode descriptions) after sanitizing it. It is the only component allowed to render raw HTML ([ADR-0009](../adr/0009-sanitize-episode-html-in-one-helper.md)).

| Field    | Value                           |
| -------- | ------------------------------- |
| Location | `app/components/SafeHtml.tsx`   |
| Type     | Server-compatible               |
| Status   | stable                          |
| Spec     | SPEC-0005, SPEC-0009            |

## Props

| Prop        | Type     | Default | Required | Description                      |
| ----------- | -------- | ------- | -------- | -------------------------------- |
| `html`      | `string` | —       | Yes      | Untrusted HTML                   |
| `className` | `string` | —       | No       | Class for the wrapping `div`     |

## Usage

```tsx
<SafeHtml html={episode.description} className={styles.description} />
```

## Security

`sanitizeHtml` (`lib/sanitize-html.ts`) keeps only `p`, `br`, `strong`, `b`, `em`, `i`, `u`, `ul`, `ol`, `li` and `a`; links must be `http`, `https` or `mailto` and get `rel="noopener noreferrer"` and `target="_blank"`. Scripts, handlers, styles, media, forms, `javascript:` and `data:` URLs are removed. The `dangerouslySetInnerHTML` line carries the only `react/no-danger` exception in the repo; any other use fails `pnpm lint`.

## Accessibility

Descriptions keep real links and paragraphs; a plain-text description (no block markup) keeps its paragraphs too, because `paragraphsFromLineBreaks` (`lib/text.ts`) turns blank lines into `p` and single line breaks into `br` before sanitizing (REQ-0009-04); text uses `--color-text` and links `--color-accent`.

## Design tokens

Styled by its parent through `className`; the episode view uses `--color-accent` and `--space-4`.

## States

Empty input renders an empty `div` (the episode view does not render it when there is no description).

## Testing

| Level     | File                                 | Covers                                         |
| --------- | ------------------------------------ | ---------------------------------------------- |
| Unit      | `lib/sanitize-html.test.ts`          | Allow-list, scripts, handlers, bad URLs, links |
| Component | `app/components/SafeHtml.test.tsx`   | Rendering, no script execution                 |
| E2E       | `e2e/episode-view.spec.ts`           | Hostile description in a real browser          |
