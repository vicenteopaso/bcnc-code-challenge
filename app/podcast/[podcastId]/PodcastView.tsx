"use client";

import { usePodcastDetail, usePodcastSidebarData } from "@/app/hooks/use-podcasts";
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
  const { data: detail, status } = usePodcastDetail(podcastId, initialDetail);
  const sidebar = usePodcastSidebarData(podcastId, detail);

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
