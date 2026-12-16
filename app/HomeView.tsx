"use client";

import Link from "next/link";
import { useCatalog } from "./providers/CatalogProvider";
import styles from "./page.module.css";

/** Home view container: unstyled list of the top podcasts until the designed view lands. */
export function HomeView() {
  const { podcasts } = useCatalog();

  return (
    <main className={styles.main}>
      <h1>Top 100 podcasts</h1>
      <ul>
        {podcasts?.map((podcast) => (
          <li key={podcast.id}>
            <Link href={`/podcast/${podcast.id}`}>{podcast.title}</Link> by {podcast.author}
          </li>
        ))}
      </ul>
    </main>
  );
}
