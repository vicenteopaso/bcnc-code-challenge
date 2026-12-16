"use client";

import { fetchPodcastDetail, fetchTopPodcasts } from "@/lib/infra/itunes-client";
import {
  podcastDetailSchema,
  podcastListSchema,
  type Podcast,
  type PodcastDetail,
} from "@/lib/podcasts/schemas";
import { useCachedResource, type CachedResource } from "./use-cached-resource";

/** The top-100 list, cached in the browser for one day. */
export function useTopPodcasts(initialData?: Podcast[]): CachedResource<Podcast[]> {
  return useCachedResource({
    key: "podcaster:top-podcasts:v1",
    schema: podcastListSchema,
    load: fetchTopPodcasts,
    initialData,
  });
}

/** One podcast's episodes, cached in the browser for one day per podcast. */
export function usePodcastDetail(
  podcastId: string,
  initialData?: PodcastDetail,
): CachedResource<PodcastDetail> {
  return useCachedResource({
    key: `podcaster:podcast:${podcastId}:v2`,
    schema: podcastDetailSchema,
    load: () => fetchPodcastDetail(podcastId),
    initialData,
  });
}
