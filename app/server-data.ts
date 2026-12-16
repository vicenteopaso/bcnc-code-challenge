import { ONE_DAY_SECONDS } from "@/lib/cache-policy";
import { logError } from "@/lib/error-logging";
import { fetchPodcastDetail, fetchTopPodcasts } from "@/lib/infra/itunes-client";
import type { Podcast, PodcastDetail } from "@/lib/podcasts/schemas";

/**
 * Server-side loaders for the first render (ADR-0010). They cache for one day through Next.js
 * and never throw: on failure they log and return undefined so the browser can load the data
 * itself through the cache-first hooks.
 */

export async function loadTopPodcasts(): Promise<Podcast[] | undefined> {
  try {
    return await fetchTopPodcasts({ revalidateSeconds: ONE_DAY_SECONDS });
  } catch (error) {
    logError(error, { context: "load-top-podcasts" });
    return undefined;
  }
}

export async function loadPodcastDetail(podcastId: string): Promise<PodcastDetail | undefined> {
  try {
    return await fetchPodcastDetail(podcastId, { revalidateSeconds: ONE_DAY_SECONDS });
  } catch (error) {
    logError(error, { context: "load-podcast-detail", podcastId });
    return undefined;
  }
}
