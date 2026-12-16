import type { Podcast } from "./schemas";

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Podcasts whose title or author contains the query, ignoring case and accents. */
export function filterPodcasts(podcasts: Podcast[], query: string): Podcast[] {
  const needle = normalize(query.trim());
  if (needle === "") return podcasts;
  return podcasts.filter((podcast) =>
    normalize(`${podcast.title} ${podcast.author}`).includes(needle),
  );
}
