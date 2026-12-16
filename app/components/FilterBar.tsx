import { useId } from "react";
import styles from "./FilterBar.module.css";

interface FilterBarProps {
  value: string;
  /** Number of podcasts currently shown. */
  count: number;
  onChange: (value: string) => void;
}

/** Search field and the live count of matching podcasts. */
export function FilterBar({ value, count, onChange }: FilterBarProps) {
  const inputId = useId();

  return (
    <div className={styles.bar}>
      <output className={styles.count}>
        {count} {count === 1 ? "podcast" : "podcasts"}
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
