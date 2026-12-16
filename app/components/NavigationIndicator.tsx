import styles from "./NavigationIndicator.module.css";

/**
 * A thin bar along the top of the header while a navigation is pending, plus a polite status
 * message for assistive technology (ADR-0012, SPEC-0006).
 */
export function NavigationIndicator({ active }: { active: boolean }) {
  return (
    <div role="status" aria-label="Navigation" className={styles.root}>
      <div className={styles.bar} data-active={active} aria-hidden="true" />
      <span className={styles.message}>{active ? "Loading page" : ""}</span>
    </div>
  );
}
