"use client";

import Link from "next/link";
import { usePodcastDetail } from "@/app/hooks/use-podcasts";
import type { PodcastDetail } from "@/lib/podcasts/schemas";
import styles from "@/app/page.module.css";

/** Episode view container: unstyled title until the designed view and player land. */
export function EpisodeView({
  podcastId,
  episodeId,
  initialDetail,
}: {
  podcastId: string;
  episodeId: string;
  initialDetail?: PodcastDetail;
}) {
  const { data: detail } = usePodcastDetail(podcastId, initialDetail);
  const episode = detail?.episodes.find((candidate) => candidate.id === episodeId);

  return (
    <main className={styles.main}>
      <h1>{episode?.title ?? `Episode ${episodeId}`}</h1>
      <p>
        <Link href={`/podcast/${podcastId}`}>Back to the podcast</Link>
      </p>
    </main>
  );
}
