import { NavLink } from "./NavLink";
import styles from "./Breadcrumbs.module.css";

export interface BreadcrumbItem {
  label: string;
  /** Omit on the last item: it is the current page and is not a link. */
  href?: string;
}

/** Trail back through the views, ending at the current page: Podcasts › Podcast › Episode. */
export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className={styles.nav}>
      <ol className={styles.list}>
        {items.map((item) => (
          <li key={item.label} className={styles.item}>
            {item.href ? (
              <NavLink href={item.href} className={styles.link}>
                {item.label}
              </NavLink>
            ) : (
              <span aria-current="page" className={styles.current}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
