# FilterBar

Search field with a live count of matching podcasts. Use it above a filterable list.

| Field    | Value                              |
| -------- | ---------------------------------- |
| Location | `app/components/FilterBar.tsx`     |
| Type     | Controlled presentational component |
| Status   | stable                             |
| Spec     | SPEC-0003                          |

## Props

| Prop       | Type                      | Default | Required | Description                      |
| ---------- | ------------------------- | ------- | -------- | -------------------------------- |
| `value`    | `string`                  | —       | Yes      | Current filter text              |
| `count`    | `number`                  | —       | Yes      | Podcasts currently shown         |
| `onChange` | `(value: string) => void` | —       | Yes      | Called on every keystroke        |

## Usage

```tsx
<FilterBar value={query} count={visible.length} onChange={setQuery} />
```

## Accessibility

- **Role / semantics:** `input type="search"` with a visually hidden `label`; the count is an `output` (implicit `status` live region).
- **Keyboard:** standard text input; the browser's clear control works.
- **Focus:** border switches to `--color-focus` with a visible outline.
- **Contrast / motion:** the input boundary uses `--color-control-border` (3:1); the border transition honors `prefers-reduced-motion`.

## Design tokens

`--color-control-border`, `--color-focus`, `--color-text`, `--color-text-muted`, `--radius-full`, `--space-2`, `--space-4`, `--text-sm`, `--duration-fast`, `--ease-out`.

## States

Default, focus-visible, empty value (placeholder shown), count of one (singular noun).

## Testing

| Level     | File                               | Covers                          |
| --------- | ---------------------------------- | ------------------------------- |
| Component | `app/components/FilterBar.test.tsx` | Label, change events, count     |
| E2E       | `e2e/home-filter.spec.ts`          | Typing filters and updates count |
