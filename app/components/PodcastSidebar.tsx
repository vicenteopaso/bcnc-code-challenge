import Image from "next/image";
import { NavLink } from "./NavLink";
import styles from "./PodcastSidebar.module.css";

const ARTWORK_SIZE = 240;
/** Rendered width: the sidebar column on wide screens, up to its maximum on narrow ones. */
const ARTWORK_SIZES = "(min-width: 48rem) 17rem, min(18rem, calc(100vw - 3rem))";

interface PodcastSidebarProps {
  title: string;
  author: string;
  image: string;
  description: string;
  /** When set, the artwork, title and author link here (the episode view links back to the podcast). */
  href?: string;
}

/**
 * Podcast summary shown beside its episodes: artwork, title, author and description. Without an
 * `href` the title is the page's `h1`; with one, the artwork, title and author form one link back to
 * the podcast (REQ-0009-01) and the page supplies its own `h1`.
 */
export function PodcastSidebar({ title, author, image, description, href }: PodcastSidebarProps) {
  // Decorative: the title is the adjacent text, so the image has an empty alt.
  const artwork = image ? (
    <Image
      className={styles.artwork}
      src={image}
      alt=""
      width={ARTWORK_SIZE}
      height={ARTWORK_SIZE}
      sizes={ARTWORK_SIZES}
      preload
    />
  ) : null;

  return (
    <aside className={styles.sidebar} aria-label="About this podcast">
      {href ? (
        <NavLink href={href} className={styles.link}>
          {artwork}
          <span className={styles.title}>{title}</span>
          {/* The space keeps the link name readable ("Title Author"); flex layout hides it. */}
          {author && (
            <>
              {" "}
              <span className={styles.author}>{author}</span>
            </>
          )}
        </NavLink>
      ) : (
        <>
          {artwork}
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.author}>{author}</p>
        </>
      )}
      {description && <p className={styles.description}>{description}</p>}
    </aside>
  );
}
