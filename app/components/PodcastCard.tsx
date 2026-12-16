import Link from "next/link";
import type { Podcast } from "@/lib/podcasts/schemas";
import styles from "./PodcastCard.module.css";

const ARTWORK_SIZE = 200;

interface PodcastCardProps {
  podcast: Podcast;
  /** Load the artwork immediately (above the fold) instead of lazily. */
  eager?: boolean;
}

/**
 * One podcast as a card. The title is the only link; its pseudo-element stretches over the whole
 * card so the card is clickable while the link name stays exactly the title.
 */
export function PodcastCard({ podcast, eager = false }: PodcastCardProps) {
  return (
    <article className={styles.card}>
      {/* Decorative: the title is the adjacent text, so the image has an empty alt (REQ-0003-06). */}
      {/* eslint-disable-next-line @next/next/no-img-element -- ADR-0011: plain img, no image proxy */}
      <img
        className={styles.artwork}
        src={podcast.image}
        alt=""
        width={ARTWORK_SIZE}
        height={ARTWORK_SIZE}
        loading={eager ? "eager" : "lazy"}
      />
      <Link href={`/podcast/${podcast.id}`} className={styles.link}>
        {podcast.title}
      </Link>
      <p className={styles.author}>{podcast.author}</p>
    </article>
  );
}
