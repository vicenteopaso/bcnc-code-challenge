"use client";

import { usePodcastDetail, usePodcastSidebarData } from "@/app/hooks/use-podcasts";
import { NavLink } from "@/app/components/NavLink";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { PodcastSidebar } from "@/app/components/PodcastSidebar";
import { SafeHtml } from "@/app/components/SafeHtml";
import { logError } from "@/lib/error-logging";
import { formatDate, formatDuration } from "@/lib/podcasts/format";
import type { PodcastDetail } from "@/lib/podcasts/schemas";
import styles from "./EpisodeView.module.css";

/** Episode view container: breadcrumb, podcast sidebar, title, audio player and description. */
export function EpisodeView({
  podcastId,
  episodeId,
  initialDetail,
}: {
  podcastId: string;
  episodeId: string;
  initialDetail?: PodcastDetail;
}) {
  const { data: detail, status } = usePodcastDetail(podcastId, initialDetail);
  const sidebar = usePodcastSidebarData(podcastId, detail);
  const episode = detail?.episodes.find((candidate) => candidate.id === episodeId);
  const podcastHref = `/podcast/${podcastId}`;
  const meta = episode
    ? [formatDate(episode.releaseDate), formatDuration(episode.durationMs)].filter(Boolean)
    : [];

  return (
    <main className={styles.layout}>
      <div className={styles.breadcrumbs}>
        <Breadcrumbs
          items={[
            { label: "Podcasts", href: "/" },
            { label: sidebar.title, href: podcastHref },
            { label: episode?.title ?? `Episode ${episodeId}` },
          ]}
        />
      </div>
      <div className={styles.sidebar}>
        <PodcastSidebar {...sidebar} href={podcastHref} />
      </div>
      <article className={styles.episode}>
        {episode && (
          <>
            <h1 className={styles.title}>{episode.title}</h1>
            {meta.length > 0 && <p className={styles.meta}>{meta.join(" · ")}</p>}
            {episode.audioUrl ? (
              <audio
                className={styles.player}
                controls
                preload="metadata"
                src={episode.audioUrl}
                onError={() =>
                  logError(new Error("Episode audio failed to load"), {
                    context: "episode-audio",
                    podcastId,
                    episodeId,
                  })
                }
              />
            ) : (
              <p className={styles.message}>Audio not available.</p>
            )}
            {episode.description && (
              <SafeHtml html={episode.description} className={styles.description} />
            )}
          </>
        )}
        {!episode && status === "loading" && (
          <p role="status" className={styles.message}>
            Loading episode…
          </p>
        )}
        {!episode && status !== "loading" && (
          <>
            <h1 className={styles.title}>Episode not found.</h1>
            <p className={styles.message}>
              <NavLink href={podcastHref}>Back to {sidebar.title}</NavLink>
            </p>
          </>
        )}
      </article>
    </main>
  );
}
