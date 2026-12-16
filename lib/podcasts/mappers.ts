import { logWarning } from "../error-logging";
import { normalizeSpaces } from "../text";
import {
  lookupEpisodeSchema,
  lookupPodcastSchema,
  lookupResponseSchema,
  topPodcastsResponseSchema,
  type Episode,
  type Podcast,
  type PodcastDetail,
} from "./schemas";

/** Maps the raw top-podcasts feed to domain podcasts. Throws if the response is malformed. */
export function parseTopPodcasts(json: unknown): Podcast[] {
  const { feed } = topPodcastsResponseSchema.parse(json);
  return feed.entry.map((entry) => ({
    id: entry.id.attributes["im:id"],
    title: normalizeSpaces(entry["im:name"].label),
    author: normalizeSpaces(entry["im:artist"].label),
    // The feed lists images smallest first; the last one is the largest.
    image: entry["im:image"].at(-1)?.label ?? "",
    summary: normalizeSpaces(entry.summary?.label ?? ""),
  }));
}

/**
 * Maps a lookup response to a podcast detail. Throws if the envelope is malformed or the
 * podcast itself is missing; episodes that fail validation are skipped and logged.
 */
export function parsePodcastDetail(json: unknown, podcastId: string): PodcastDetail {
  const { results } = lookupResponseSchema.parse(json);

  const podcast = results
    .map((result) => lookupPodcastSchema.safeParse(result))
    .find((parsed) => parsed.success);
  if (!podcast?.success) {
    throw new Error("Lookup response has no podcast entry");
  }

  const episodes: Episode[] = [];
  for (const result of results) {
    if (lookupPodcastSchema.safeParse(result).success) continue;
    const parsed = lookupEpisodeSchema.safeParse(result);
    if (!parsed.success) {
      logWarning("Skipped an episode that failed validation", {
        context: "parse-podcast-detail",
        podcastId,
      });
      continue;
    }
    episodes.push({
      id: parsed.data.trackId,
      title: normalizeSpaces(parsed.data.trackName),
      releaseDate: parsed.data.releaseDate,
      durationMs: parsed.data.trackTimeMillis,
      description: normalizeSpaces(parsed.data.description ?? ""),
      audioUrl: parsed.data.episodeUrl,
    });
  }

  return {
    id: podcastId,
    episodeCount: podcast.data.trackCount,
    title: normalizeSpaces(podcast.data.collectionName ?? ""),
    author: normalizeSpaces(podcast.data.artistName ?? ""),
    image: podcast.data.artworkUrl600 ?? "",
    episodes,
  };
}
