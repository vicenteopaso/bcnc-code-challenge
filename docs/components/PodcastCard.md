# PodcastCard

One podcast in the home grid: artwork, title and "Author: {name}" (as in the challenge mockup). Use it for podcast lists; not for episodes.

| Field    | Value                                |
| -------- | ------------------------------------ |
| Location | `app/components/PodcastCard.tsx`     |
| Type     | Client component (reveal state)      |
| Status   | stable                               |
| Spec     | SPEC-0003, SPEC-0009                 |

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
- **Screen reader:** artwork (`next/image`) has `alt=""` because the title is adjacent text; the author is a paragraph prefixed "Author:", omitted when the author is unknown (REQ-0009-02). A podcast without artwork shows an empty `aria-hidden` placeholder.
- **Contrast / motion:** text uses `--color-text` and `--color-text-muted`; the hover lift is disabled under `prefers-reduced-motion` through the motion tokens.

## Design tokens

`--color-text`, `--color-text-muted`, `--color-surface`, `--color-focus`, `--radius-md`, `--shadow-soft`, `--shadow-lift`, `--space-1`, `--space-2`, `--text-sm`, `--weight-medium`, `--duration-base`, `--ease-out`.

## States

Default, hover (artwork lifts), focus-visible (ring and lift). No disabled state.

**Reveal.** The card is hidden (`data-revealed="false"`, opacity 0, 4px down, space reserved) until it is in the viewport and its artwork has loaded, failed, or 2 seconds have passed; then `lib/reveal-queue.ts` spaces reveals at least 20ms apart (never more than 400ms of delay) and the card rises and fades in over 150ms. The first reveal runs immediately. `onRevealed` reports it once; the home view uses it to end the navigation bar, which is active from the first paint (via `data-loading` on the server-rendered `main`) until the first tile appears. The tiles themselves stay hidden until hydration and their artwork, so a tile never shows without its image. Below-the-fold cards are not scheduled until scrolled to. Without JavaScript (`scripting: none`) and under reduced motion the card shows without movement. See SPEC-0008.

## Testing

| Level     | File                                  | Covers                                  |
| --------- | ------------------------------------- | --------------------------------------- |
| Component | `app/components/PodcastCard.test.tsx` | Link name and href, artwork attributes  |
| E2E       | `e2e/ui-polish.spec.ts`               | Hidden until artwork loads; timeout     |
| A11y      | `e2e/views.a11y.ts`                   | axe on the home view                    |
