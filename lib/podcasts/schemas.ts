import { z } from "zod";

/** Podcast ids in URLs and API calls are numeric strings; anything else is rejected. */
export const podcastIdSchema = z.string().regex(/^\d+$/);

// ---- Domain shapes (also the shape stored in the browser cache) ----

export const podcastSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  image: z.string(),
  summary: z.string(),
});
export type Podcast = z.infer<typeof podcastSchema>;
export const podcastListSchema = z.array(podcastSchema);

export const episodeSchema = z.object({
  id: z.string(),
  title: z.string(),
  /** ISO 8601 timestamp. */
  releaseDate: z.string(),
  durationMs: z.number().optional(),
  description: z.string(),
  audioUrl: z.string().optional(),
});
export type Episode = z.infer<typeof episodeSchema>;

export const podcastDetailSchema = z.object({
  id: z.string(),
  /** The podcast's total episode count; can exceed `episodes.length` (API cap). */
  episodeCount: z.number(),
  /** Podcast name, author and artwork from the lookup, for podcasts outside the top 100. */
  title: z.string(),
  author: z.string(),
  image: z.string(),
  episodes: z.array(episodeSchema),
});
export type PodcastDetail = z.infer<typeof podcastDetailSchema>;

// ---- Raw iTunes API shapes ----

const label = z.object({ label: z.string() });

export const topPodcastsResponseSchema = z.object({
  feed: z.object({
    entry: z.array(
      z.object({
        "im:name": label,
        "im:image": z.array(label).min(1),
        summary: label.optional(),
        "im:artist": label,
        id: z.object({ attributes: z.object({ "im:id": podcastIdSchema }) }),
      }),
    ),
  }),
});

export const lookupResponseSchema = z.object({ results: z.array(z.unknown()) });

export const lookupPodcastSchema = z.object({
  kind: z.literal("podcast"),
  trackCount: z.coerce.number(),
  collectionName: z.string().optional(),
  artistName: z.string().optional(),
  artworkUrl600: z.string().optional(),
});

export const lookupEpisodeSchema = z.object({
  wrapperType: z.literal("podcastEpisode"),
  trackId: z.coerce.string(),
  trackName: z.string(),
  releaseDate: z.string(),
  trackTimeMillis: z.number().optional(),
  description: z.string().optional(),
  episodeUrl: z.string().optional(),
});
