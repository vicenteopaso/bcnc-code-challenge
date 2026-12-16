"use client";

import { usePodcastDetail } from "@/app/hooks/use-podcasts";
import { useCatalog } from "@/app/providers/CatalogProvider";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { EpisodeTable } from "@/app/components/EpisodeTable";
import { PodcastSidebar } from "@/app/components/PodcastSidebar";
import type { PodcastDetail } from "@/lib/podcasts/schemas";
import styles from "./PodcastView.module.css";

/** Podcast view container: sidebar, episode count and the episode table. */
export function PodcastView({
  podcastId,
  initialDetail,
}: {
  podcastId: string;
  initialDetail?: PodcastDetail;
}) {
  const { podcasts } = useCatalog();
  const { data: detail, status } = usePodcastDetail(podcastId, initialDetail);
  const catalogEntry = podcasts?.find((candidate) => candidate.id === podcastId);

  // The catalog is the primary source; the detail covers podcasts outside the top 100.
  const sidebar = {
    title: catalogEntry?.title || detail?.title || `Podcast ${podcastId}`,
    author: catalogEntry?.author || detail?.author || "",
    image: catalogEntry?.image || detail?.image || "",
    description: catalogEntry?.summary ?? "",
  };

  return (
    <main className={styles.layout}>
      <div className={styles.breadcrumbs}>
        <Breadcrumbs items={[{ label: "Podcasts", href: "/" }, { label: sidebar.title }]} />
      </div>
      <div className={styles.sidebar}>
        <PodcastSidebar {...sidebar} />
      </div>
      <section className={styles.episodes} aria-label="Episodes">
        {status === "loading" && (
          <p role="status" className={styles.message}>
            Loading episodes…
          </p>
        )}
        {detail && (
          <>
            <h2 className={styles.count}>Episodes: {detail.episodeCount}</h2>
            {detail.episodeCount > detail.episodes.length && detail.episodes.length > 0 && (
              <p className={styles.note}>Showing the {detail.episodes.length} most recent.</p>
            )}
          </>
        )}
        {status !== "loading" && (detail?.episodes.length ?? 0) === 0 && (
          <p role="status" className={styles.message}>
            No episodes available.
          </p>
        )}
        {detail && detail.episodes.length > 0 && (
          <EpisodeTable podcastId={podcastId} episodes={detail.episodes} />
        )}
      </section>
    </main>
  );
}
