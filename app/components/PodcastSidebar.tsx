import Link from "next/link";
import styles from "./PodcastSidebar.module.css";

const ARTWORK_SIZE = 240;

interface PodcastSidebarProps {
  title: string;
  author: string;
  image: string;
  description: string;
  /** When set, the artwork and title link here (the episode view links back to the podcast). */
  href?: string;
}

/**
 * Podcast summary shown beside its episodes: artwork, title, author and description. Without an
 * `href` the title is the page's `h1`; with one it is a link and the page supplies its own `h1`.
 */
export function PodcastSidebar({ title, author, image, description, href }: PodcastSidebarProps) {
  // Decorative: the title is the adjacent text, so the image has an empty alt.
  const artwork = image ? (
    // eslint-disable-next-line @next/next/no-img-element -- ADR-0011: plain img, no image proxy
    <img className={styles.artwork} src={image} alt="" width={ARTWORK_SIZE} height={ARTWORK_SIZE} />
  ) : null;

  return (
    <aside className={styles.sidebar} aria-label="About this podcast">
      {href ? (
        <Link href={href} className={styles.link}>
          {artwork}
          <span className={styles.title}>{title}</span>
        </Link>
      ) : (
        <>
          {artwork}
          <h1 className={styles.title}>{title}</h1>
        </>
      )}
      <p className={styles.author}>{author}</p>
      {description && <p className={styles.description}>{description}</p>}
    </aside>
  );
}
