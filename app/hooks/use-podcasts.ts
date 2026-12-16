"use client";

import { useEffect } from "react";
import { fetchPodcastDetail, fetchTopPodcasts } from "@/lib/infra/itunes-client";
import { pruneCacheEntries } from "@/lib/infra/storage-cache";
import {
  CACHE_KEY_PREFIX,
  TOP_PODCASTS_CACHE_KEY,
  isCurrentCacheKey,
  podcastCacheKey,
} from "@/lib/cache-policy";
import {
  podcastDetailSchema,
  podcastListSchema,
  type Podcast,
  type PodcastDetail,
} from "@/lib/podcasts/schemas";
import { useCatalog } from "@/app/providers/CatalogProvider";
import { useCachedResource, type CachedResource } from "./use-cached-resource";

/** The top-100 list, cached in the browser for one day. */
export function useTopPodcasts(initialData?: Podcast[]): CachedResource<Podcast[]> {
  return useCachedResource({
    key: TOP_PODCASTS_CACHE_KEY,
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
    key: podcastCacheKey(podcastId),
    schema: podcastDetailSchema,
    load: () => fetchPodcastDetail(podcastId),
    initialData,
  });
}

/** Once per page load, removes cache entries left by older cache-key versions (REQ-0009-05). */
export function usePruneStaleCache(): void {
  useEffect(() => {
    pruneCacheEntries(CACHE_KEY_PREFIX, isCurrentCacheKey);
  }, []);
}

/** What the sidebar shows for a podcast. */
export interface PodcastSidebarData {
  title: string;
  author: string;
  image: string;
  description: string;
}

/**
 * Sidebar data for a podcast: the catalog entry first, then the lookup detail (for podcasts outside
 * the top 100), then a generic title. Only the catalog has a description.
 */
export function usePodcastSidebarData(
  podcastId: string,
  detail: PodcastDetail | undefined,
): PodcastSidebarData {
  const { podcasts } = useCatalog();
  const entry = podcasts?.find((candidate) => candidate.id === podcastId);

  return {
    title: entry?.title || detail?.title || `Podcast ${podcastId}`,
    author: entry?.author || detail?.author || "",
    image: entry?.image || detail?.image || "",
    description: entry?.summary ?? "",
  };
}
