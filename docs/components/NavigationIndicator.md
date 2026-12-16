# NavigationIndicator

The header's bottom divider, which comes alive while a link navigation is pending: a 1px hairline when idle, thickening to 3px with a tinted track and a sweeping accent segment while pending. It is always present, so it never pops in from nothing. A polite status message serves assistive technology. A deliberate deviation from the challenge's "upper right corner" ([ADR-0012](../adr/0012-top-progress-bar-for-navigation.md)).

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

## Home page loading

The home page renders `<main data-loading="true">` until its first tile is revealed. The bar's stylesheet reads it (`body:has(main[data-loading="true"])`, with `scripting: enabled`), so the bar is already active in the server HTML, before hydration. After hydration the home view holds a pending navigation for the same period. Browsers without `:has` simply show the bar from hydration on.

## Design tokens

`--color-border`, `--color-accent`, `--color-accent-soft`, `--duration-fast`, `--ease-out`. The violet accent on white is 6.49:1, above the 3:1 needed for graphics.

## Known limit

Only link clicks are observed (`useLinkStatus`); browser back and forward are not.

## Testing

| Level     | File                                         | Covers                           |
| --------- | -------------------------------------------- | -------------------------------- |
| Component | `app/components/NavigationIndicator.test.tsx` | Idle, active, hidden bar        |
| Unit      | `lib/navigation-status.test.ts`              | Pending count store              |
| Hook      | `app/hooks/use-navigation-pending.test.tsx`  | Follows the store                |
| E2E       | `e2e/navigation-indicator.spec.ts`           | Bar and message while held, then cleared |
