# PodcastSidebar

Podcast summary shown beside its episodes: artwork, title, author and description. Reused by the episode view in step 6.

| Field    | Value                                  |
| -------- | -------------------------------------- |
| Location | `app/components/PodcastSidebar.tsx`    |
| Type     | Server-compatible (no client state)    |
| Status   | stable                                 |
| Spec     | SPEC-0004, SPEC-0009                   |

## Props

| Prop          | Type     | Default | Required | Description                                                  |
| ------------- | -------- | ------- | -------- | ------------------------------------------------------------ |
| `title`       | `string` | —       | Yes      | Podcast title                                                |
| `author`      | `string` | —       | Yes      | Podcast author                                               |
| `image`       | `string` | —       | Yes      | Artwork URL; no image is rendered when empty                 |
| `description` | `string` | —       | Yes      | Plain-text description; the block is omitted when empty      |
| `href`        | `string` | —       | No       | Links the artwork, title and author as one link (the episode view links back to the podcast, REQ-0009-01) |

## Usage

```tsx
<PodcastSidebar title="Song Exploder" author="…" image={url} description="…" />
<PodcastSidebar {...podcast} href={`/podcast/${id}`} />
```

## Accessibility

- **Role / semantics:** an `aside` labelled "About this podcast". Without `href` the title is the page's `h1`; with `href` the artwork, title and author form one link (name "Title Author") and the page supplies its own `h1`.
- **Keyboard:** with `href`, `Tab` reaches the link and `Enter` follows it.
- **Screen reader:** artwork (`next/image`, preloaded as the likely LCP image) has `alt=""` because the title is adjacent text.
- **Contrast / motion:** muted text uses `--color-text-muted`; the hover colour change honors `prefers-reduced-motion` through the motion tokens.

## Design tokens

`--color-text-muted`, `--color-accent`, `--color-border`, `--color-surface`, `--radius-md`, `--shadow-soft`, `--space-*`, `--text-lg`, `--text-sm`, `--weight-semibold`, `--duration-fast`, `--ease-out`.

## States

Default, with link (hover colours the title), without image, without description.

## Testing

| Level     | File                                    | Covers                                   |
| --------- | --------------------------------------- | ---------------------------------------- |
| Component | `app/components/PodcastSidebar.test.tsx` | Content, link, no image, no description  |
| E2E       | `e2e/podcast-view.spec.ts`              | Sidebar in the podcast view              |
| E2E       | `e2e/challenge-fidelity.spec.ts`        | Author link on the episode view; no overflow with plain-text descriptions |
