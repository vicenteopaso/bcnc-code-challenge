import Link from "next/link";
import styles from "./Header.module.css";

/** App header. The title links to the home view (challenge: header requirements). */
export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.title}>
          Podcaster
        </Link>
      </div>
    </header>
  );
}
