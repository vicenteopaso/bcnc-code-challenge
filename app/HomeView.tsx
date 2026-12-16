"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { beginNavigation } from "@/lib/navigation-status";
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

  // The navigation bar stays active from mount until the first tile is revealed, so a slow
  // first paint of artwork reads as loading rather than as an empty page (SPEC-0008).
  const endLoading = useRef<(() => void) | null>(null);
  useEffect(() => {
    const end = beginNavigation();
    endLoading.current = end;
    return end;
  }, []);
  // Also rendered into the server HTML as `data-loading`, which the bar's stylesheet reads so the
  // bar shows before hydration.
  const [waiting, setWaiting] = useState(true);
  const handleRevealed = useCallback(() => {
    endLoading.current?.();
    setWaiting(false);
  }, []);
  const nothingToShow = visible.length === 0;
  useEffect(() => {
    if (nothingToShow) endLoading.current?.();
  }, [nothingToShow]);

  return (
    <main className={styles.main} data-loading={waiting && !nothingToShow}>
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
              <PodcastCard
                podcast={podcast}
                eager={index < EAGER_CARDS}
                onRevealed={handleRevealed}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
