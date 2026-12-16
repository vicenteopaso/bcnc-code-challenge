"use client";

import Link from "next/link";
import { usePodcastDetail } from "@/app/hooks/use-podcasts";
import { useCatalog } from "@/app/providers/CatalogProvider";
import { formatDate, formatDuration } from "@/lib/podcasts/format";
import type { PodcastDetail } from "@/lib/podcasts/schemas";
import styles from "@/app/page.module.css";

/** Podcast view container: unstyled details and episode list until the designed view lands. */
export function PodcastView({
  podcastId,
  initialDetail,
}: {
  podcastId: string;
  initialDetail?: PodcastDetail;
}) {
  const { podcasts } = useCatalog();
  const { data: detail } = usePodcastDetail(podcastId, initialDetail);
  const podcast = podcasts?.find((candidate) => candidate.id === podcastId);

  return (
    <main className={styles.main}>
      <h1>{podcast?.title ?? `Podcast ${podcastId}`}</h1>
      {podcast && (
        <>
          <p>by {podcast.author}</p>
          <p>{podcast.summary}</p>
        </>
      )}
      {detail && (
        <>
          <h2>Episodes: {detail.episodeCount}</h2>
          <ul>
            {detail.episodes.map((episode) => (
              <li key={episode.id}>
                <Link href={`/podcast/${podcastId}/episode/${episode.id}`}>{episode.title}</Link>{" "}
                {formatDate(episode.releaseDate)} {formatDuration(episode.durationMs)}
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
