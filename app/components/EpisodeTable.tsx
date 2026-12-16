import { NavLink } from "./NavLink";
import { formatDate, formatDuration } from "@/lib/podcasts/format";
import type { Episode } from "@/lib/podcasts/schemas";
import styles from "./EpisodeTable.module.css";

interface EpisodeTableProps {
  podcastId: string;
  episodes: Episode[];
}

/** A podcast's episodes: title (a link to the episode), release date and duration. */
export function EpisodeTable({ podcastId, episodes }: EpisodeTableProps) {
  return (
    <table className={styles.table}>
      <caption className={styles.caption}>Episodes</caption>
      <thead>
        <tr>
          <th scope="col">Title</th>
          <th scope="col" className={styles.numeric}>
            Date
          </th>
          <th scope="col" className={styles.numeric}>
            Duration
          </th>
        </tr>
      </thead>
      <tbody>
        {episodes.map((episode) => (
          <tr key={episode.id}>
            <td>
              <NavLink href={`/podcast/${podcastId}/episode/${episode.id}`} className={styles.link}>
                {episode.title}
              </NavLink>
            </td>
            <td className={styles.numeric}>{formatDate(episode.releaseDate)}</td>
            <td className={styles.numeric}>{formatDuration(episode.durationMs)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
