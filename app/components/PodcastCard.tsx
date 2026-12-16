"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { NavLink } from "./NavLink";
import { scheduleReveal } from "@/lib/reveal-queue";
import type { Podcast } from "@/lib/podcasts/schemas";
import styles from "./PodcastCard.module.css";

const ARTWORK_SIZE = 200;
/** Rendered width: the grid column on wide screens, the viewport minus page padding on narrow ones. */
const ARTWORK_SIZES = "(min-width: 48rem) 13rem, calc(100vw - 3rem)";
/** A tile whose artwork is still loading this long after it came into view appears anyway. */
const ARTWORK_TIMEOUT_MS = 2000;

interface PodcastCardProps {
  podcast: Podcast;
  /** Load the artwork immediately (above the fold) instead of lazily. */
  eager?: boolean;
  /** Called once when the card has been revealed (SPEC-0008). */
  onRevealed?: () => void;
}

/**
 * One podcast as a card. The title is the only link; its pseudo-element stretches over the whole
 * card so the card is clickable while the link name stays exactly the title.
 *
 * The card is revealed (a short rise and fade) once it is in the viewport and its artwork has
 * loaded, failed, or taken too long, so a tile never appears as an empty box (SPEC-0008).
 */
export function PodcastCard({ podcast, eager = false, onRevealed }: PodcastCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [revealed, setRevealed] = useState(false);
  const onRevealedRef = useRef(onRevealed);
  useEffect(() => {
    onRevealedRef.current = onRevealed;
  }, [onRevealed]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return undefined;
    const image = imageRef.current;

    let inView = false;
    let ready = !image || image.complete;
    let done = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let cancelReveal = () => {};

    const tryReveal = () => {
      if (done || !inView || !ready) return;
      done = true;
      clearTimeout(timeout);
      cancelReveal = scheduleReveal(() => {
        setRevealed(true);
        onRevealedRef.current?.();
      });
    };
    const onArtwork = () => {
      ready = true;
      tryReveal();
    };
    const enterView = () => {
      inView = true;
      timeout = setTimeout(onArtwork, ARTWORK_TIMEOUT_MS);
      tryReveal();
    };

    image?.addEventListener("load", onArtwork);
    image?.addEventListener("error", onArtwork);

    // Without IntersectionObserver the card counts as in view straight away.
    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === "undefined") {
      enterView();
    } else {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        observer?.disconnect();
        enterView();
      });
      observer.observe(card);
    }

    return () => {
      observer?.disconnect();
      image?.removeEventListener("load", onArtwork);
      image?.removeEventListener("error", onArtwork);
      clearTimeout(timeout);
      cancelReveal();
    };
  }, [podcast.image]);

  return (
    <article className={styles.card} ref={cardRef} data-revealed={revealed}>
      {podcast.image ? (
        // Decorative: the title is the adjacent text, so the image has an empty alt (REQ-0003-06).
        <Image
          ref={imageRef}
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
      {/* "Author:" prefix as in the challenge mockup (REQ-0009-02). */}
      {podcast.author && <p className={styles.author}>Author: {podcast.author}</p>}
    </article>
  );
}
