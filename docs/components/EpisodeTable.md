# EpisodeTable

A podcast's episodes as a table: title (a link to the episode), release date and duration.

| Field    | Value                              |
| -------- | ---------------------------------- |
| Location | `app/components/EpisodeTable.tsx`  |
| Type     | Server-compatible (no client state) |
| Status   | stable                             |
| Spec     | SPEC-0004                          |

## Props

| Prop        | Type        | Default | Required | Description                          |
| ----------- | ----------- | ------- | -------- | ------------------------------------ |
| `podcastId` | `string`    | —       | Yes      | Used to build the episode links      |
| `episodes`  | `Episode[]` | —       | Yes      | Episodes to list, newest first       |

## Usage

```tsx
<EpisodeTable podcastId="111" episodes={detail.episodes} />
```

## Accessibility

- **Role / semantics:** a native `table` with a visually hidden `caption` and `th scope="col"` headers; the title cell holds one real link.
- **Keyboard:** `Tab` moves through the episode links.
- **Screen reader:** date and duration are plain text in their own cells; an unknown duration is an empty cell.
- **Contrast / motion:** header text uses `--color-text-muted`; link hover colour honors `prefers-reduced-motion`.

## Design tokens

`--color-text`, `--color-text-muted`, `--color-accent`, `--color-border`, `--space-2`, `--space-3`, `--space-4`, `--text-sm`, `--weight-medium`.

## States

Default, link hover. Date and duration use tabular numerals and are right-aligned. Rows enter with a 140ms rise and fade, 25ms apart, for the first 24 rows (the rest share the last delay); the row index is passed as `--row-index`. Off under reduced motion (SPEC-0008).

## Testing

| Level     | File                                 | Covers                                  |
| --------- | ------------------------------------ | --------------------------------------- |
| Component | `app/components/EpisodeTable.test.tsx` | Headers, rows, links, unknown duration |
| E2E       | `e2e/podcast-view.spec.ts`           | Table in the podcast view               |
| E2E       | `e2e/ui-polish.spec.ts`              | Stagger delays and cap                  |
