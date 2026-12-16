import { useId } from "react";
import styles from "./FilterBar.module.css";

interface FilterBarProps {
  value: string;
  /** Number of podcasts currently shown. */
  count: number;
  onChange: (value: string) => void;
}

/**
 * Search field and the live count of matching podcasts. The count is a badge showing only the
 * number, as in the challenge mockup; the noun is kept for assistive technology (REQ-0009-03).
 */
export function FilterBar({ value, count, onChange }: FilterBarProps) {
  const inputId = useId();

  return (
    <div className={styles.bar}>
      <output className={styles.count}>
        <span className={styles.badge}>{count}</span>
        <span className={styles.visuallyHidden}> {count === 1 ? "podcast" : "podcasts"}</span>
      </output>
      <label htmlFor={inputId} className={styles.label}>
        Filter podcasts
      </label>
      <input
        id={inputId}
        className={styles.input}
        type="search"
        placeholder="Filter by title or author"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
