import Image from "next/image";
import { NavLink } from "./NavLink";
import type { Podcast } from "@/lib/podcasts/schemas";
import styles from "./PodcastCard.module.css";

const ARTWORK_SIZE = 200;
/** Rendered width: the grid column on wide screens, the viewport minus page padding on narrow ones. */
const ARTWORK_SIZES = "(min-width: 48rem) 13rem, calc(100vw - 3rem)";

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
      {podcast.image ? (
        // Decorative: the title is the adjacent text, so the image has an empty alt (REQ-0003-06).
        <Image
          className={styles.artwork}
          src={podcast.image}
          alt=""
          width={ARTWORK_SIZE}
          height={ARTWORK_SIZE}
          sizes={ARTWORK_SIZES}
          loading={eager ? "eager" : "lazy"}
        />
      ) : (
        <span className={styles.artwork} aria-hidden="true" />
      )}
      <NavLink href={`/podcast/${podcast.id}`} className={styles.link}>
        {podcast.title}
      </NavLink>
      <p className={styles.author}>{podcast.author}</p>
    </article>
  );
}
