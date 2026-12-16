import type { ReactNode } from "react";
import { NavLink } from "./NavLink";
import styles from "./Header.module.css";

/**
 * App header. The title links to the home view (challenge: header requirements); the optional
 * `indicator` slot sits along the header's top edge (the navigation progress bar, ADR-0012).
 */
export function Header({ indicator }: { indicator?: ReactNode }) {
  return (
    <header className={styles.header}>
      {indicator}
      <div className={styles.inner}>
        <NavLink href="/" className={styles.title}>
          Podcaster
        </NavLink>
      </div>
    </header>
  );
}
