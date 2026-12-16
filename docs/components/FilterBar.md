# FilterBar

Search field with a live count of matching podcasts, shown as a badge with only the number, as in the challenge mockup. Use it above a filterable list.

| Field    | Value                              |
| -------- | ---------------------------------- |
| Location | `app/components/FilterBar.tsx`     |
| Type     | Controlled presentational component |
| Status   | stable                             |
| Spec     | SPEC-0003, SPEC-0009               |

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

- **Role / semantics:** `input type="search"` with a visually hidden `label`; the count is an `output` (implicit `status` live region) whose badge shows the number and whose visually hidden noun ("podcasts") makes the announcement "100 podcasts" (REQ-0009-03).
- **Keyboard:** standard text input; the browser's clear control works.
- **Focus:** border switches to `--color-focus` with a visible outline.
- **Contrast / motion:** the badge is `--color-on-accent` on `--color-accent` (6.49:1); the input boundary uses `--color-control-border` (3:1); the border transition honors `prefers-reduced-motion`.

## Design tokens

`--color-accent`, `--color-on-accent`, `--color-control-border`, `--color-focus`, `--color-text`, `--color-text-muted`, `--weight-semibold`, `--radius-sm`, `--space-1`, `--space-2`, `--space-4`, `--text-sm`, `--duration-fast`, `--ease-out`.

## States

Default, focus-visible, empty value (placeholder shown), count of one (singular noun).

## Testing

| Level     | File                               | Covers                          |
| --------- | ---------------------------------- | ------------------------------- |
| Component | `app/components/FilterBar.test.tsx` | Label, change events, count     |
| E2E       | `e2e/home-filter.spec.ts`          | Typing filters and updates count |
| E2E       | `e2e/challenge-fidelity.spec.ts`   | The badge shows only the number  |
