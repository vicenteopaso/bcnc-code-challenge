# NavigationIndicator

A thin bar along the top of the header while a link navigation is pending, with a polite status message for assistive technology. A deliberate deviation from the challenge's "upper right corner" ([ADR-0012](../adr/0012-top-progress-bar-for-navigation.md)).

| Field    | Value                                   |
| -------- | --------------------------------------- |
| Location | `app/components/NavigationIndicator.tsx` |
| Type     | Server-compatible (presentational)      |
| Status   | stable                                  |
| Spec     | SPEC-0006                               |

## Props

| Prop     | Type      | Default | Required | Description                         |
| -------- | --------- | ------- | -------- | ----------------------------------- |
| `active` | `boolean` | —       | Yes      | True while a navigation is pending  |

## Usage

The layout renders `NavigationStatus` (`app/NavigationStatus.tsx`), which feeds this component from `useNavigationPending`, into the `indicator` slot of `Header`.

```tsx
<Header indicator={<NavigationStatus />} />
```

## Accessibility

- A `role="status"` region named "Navigation" says "Loading page" only while active.
- The bar is `aria-hidden`.
- Under `prefers-reduced-motion` the bar is static instead of sliding.

## Design tokens

`--color-accent`, `--duration-fast`, `--ease-out`. The accent `#0a5bd3` on white is about 6:1, above the 3:1 needed for graphics.

## Known limit

Only link clicks are observed (`useLinkStatus`); browser back and forward are not.

## Testing

| Level     | File                                         | Covers                           |
| --------- | -------------------------------------------- | -------------------------------- |
| Component | `app/components/NavigationIndicator.test.tsx` | Idle, active, hidden bar        |
| Unit      | `lib/navigation-status.test.ts`              | Pending count store              |
| Hook      | `app/hooks/use-navigation-pending.test.tsx`  | Follows the store                |
| E2E       | `e2e/navigation-indicator.spec.ts`           | Bar and message while held, then cleared |
