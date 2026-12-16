# PodcastCard

One podcast in the home grid: artwork, title and author. Use it for podcast lists; not for episodes.

| Field    | Value                                |
| -------- | ------------------------------------ |
| Location | `app/components/PodcastCard.tsx`     |
| Type     | Server-compatible (no client state)  |
| Status   | stable                               |
| Spec     | SPEC-0003                            |

## Props

| Prop      | Type      | Default | Required | Description                                           |
| --------- | --------- | ------- | -------- | ----------------------------------------------------- |
| `podcast` | `Podcast` | —       | Yes      | Podcast from the catalog                              |
| `eager`   | `boolean` | `false` | No       | Load the artwork immediately instead of lazily        |

## Usage

```tsx
<PodcastCard podcast={podcast} eager={index < 8} />
```

## Accessibility

- **Role / semantics:** an `article` with one real link (the title). The link's pseudo-element stretches its hit area over the card, so the link name is exactly the title.
- **Keyboard:** `Tab` reaches the link; `Enter` follows it.
- **Focus:** the focus ring is drawn around the artwork when the link has `:focus-visible`.
- **Screen reader:** artwork (`next/image`) has `alt=""` because the title is adjacent text; the author is a paragraph. A podcast without artwork shows an empty `aria-hidden` placeholder.
- **Contrast / motion:** text uses `--color-text` and `--color-text-muted`; the hover lift is disabled under `prefers-reduced-motion` through the motion tokens.

## Design tokens

`--color-text`, `--color-text-muted`, `--color-surface`, `--color-focus`, `--radius-md`, `--shadow-soft`, `--shadow-lift`, `--space-1`, `--space-2`, `--text-sm`, `--weight-medium`, `--duration-base`, `--ease-out`.

## States

Default, hover (artwork lifts), focus-visible (ring and lift). No disabled or loading state.

## Testing

| Level     | File                                  | Covers                                  |
| --------- | ------------------------------------- | --------------------------------------- |
| Component | `app/components/PodcastCard.test.tsx` | Link name and href, artwork attributes  |
| A11y      | `e2e/views.a11y.ts`                   | axe on the home view                    |
