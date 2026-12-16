# NavLink

The only way to link between views. A `next/link` that also reports its pending navigation, so the header indicator can show it. Lint forbids importing `next/link` anywhere else ([SPEC-0006](../specs/0006-navigation-indicator/spec.md)).

| Field    | Value                         |
| -------- | ----------------------------- |
| Location | `app/components/NavLink.tsx`  |
| Type     | Client (`useLinkStatus`)      |
| Status   | stable                        |
| Spec     | SPEC-0006                     |

## Props

The props of `next/link` (`href`, `className`, and so on), plus `children`.

## Usage

```tsx
<NavLink href={`/podcast/${id}`}>{title}</NavLink>
```

## How it works

A hidden child inside the link reads `useLinkStatus`. While the link is pending it registers one pending navigation in `lib/navigation-status.ts`; it ends it when the status clears or the link unmounts.

## Accessibility

Renders a normal anchor; the reporter renders nothing, so the link's accessible name is unchanged.

## Testing

| Level     | File                           | Covers                                      |
| --------- | ------------------------------ | ------------------------------------------- |
| Component | `app/components/NavLink.test.tsx` | Link output, pending, clear, unmount      |
| E2E       | `e2e/navigation-indicator.spec.ts` | Pending shows the bar in a real browser |
