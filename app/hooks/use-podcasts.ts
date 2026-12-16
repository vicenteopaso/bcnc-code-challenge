"use client";

import { fetchPodcastDetail, fetchTopPodcasts } from "@/lib/infra/itunes-client";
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
    key: "podcaster:top-podcasts:v2",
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
    key: `podcaster:podcast:${podcastId}:v3`,
    schema: podcastDetailSchema,
    load: () => fetchPodcastDetail(podcastId),
    initialData,
  });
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
