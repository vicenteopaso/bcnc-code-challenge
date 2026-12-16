# Breadcrumbs

A trail back through the views, ending at the current page: Podcasts › Podcast › Episode. Used at the top of the podcast and episode views.

| Field    | Value                              |
| -------- | ---------------------------------- |
| Location | `app/components/Breadcrumbs.tsx`   |
| Type     | Server-compatible (no client state) |
| Status   | stable                             |
| Spec     | SPEC-0004                          |

## Props

| Prop    | Type               | Default | Required | Description                                                  |
| ------- | ------------------ | ------- | -------- | ------------------------------------------------------------ |
| `items` | `BreadcrumbItem[]` | —       | Yes      | `{ label, href? }`; the last item omits `href` (current page) |

## Usage

```tsx
<Breadcrumbs items={[{ label: "Podcasts", href: "/" }, { label: podcast.title }]} />
```

## Accessibility

- **Role / semantics:** `nav` labelled "Breadcrumb" with an ordered list; the current page is plain text with `aria-current="page"`.
- **Keyboard:** `Tab` reaches each link; `Enter` follows it.
- **Contrast / motion:** links use `--color-accent`, the current item `--color-text-muted`; separators are CSS content and not announced.

## Design tokens

`--color-accent`, `--color-text-muted`, `--text-sm`, `--space-2`.

## States

Link (hover underlines), current page.

## Testing

| Level     | File                                 | Covers                           |
| --------- | ------------------------------------ | -------------------------------- |
| Component | `app/components/Breadcrumbs.test.tsx` | Links, current page, nav name    |
| E2E       | `e2e/podcast-view.spec.ts`           | Back to the list, no reload      |
