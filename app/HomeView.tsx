"use client";

import { useState } from "react";
import { filterPodcasts } from "@/lib/podcasts/filter";
import { FilterBar } from "./components/FilterBar";
import { PodcastCard } from "./components/PodcastCard";
import { useCatalog } from "./providers/CatalogProvider";
import styles from "./page.module.css";

/** Cards loaded immediately; the rest load lazily as they scroll into view. */
const EAGER_CARDS = 8;

/** Home view container: owns the filter text and shows the matching podcasts. */
export function HomeView() {
  const { podcasts } = useCatalog();
  const [query, setQuery] = useState("");
  const visible = filterPodcasts(podcasts ?? [], query);

  return (
    <main className={styles.main}>
      <div className={styles.toolbar}>
        <h1 className={styles.heading}>Top podcasts</h1>
        <FilterBar value={query} count={visible.length} onChange={setQuery} />
      </div>
      {visible.length === 0 ? (
        <p role="status" className={styles.empty}>
          {podcasts ? "No podcasts match your filter." : "No podcasts to show."}
        </p>
      ) : (
        <ul className={styles.grid}>
          {visible.map((podcast, index) => (
            <li key={podcast.id}>
              <PodcastCard podcast={podcast} eager={index < EAGER_CARDS} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
