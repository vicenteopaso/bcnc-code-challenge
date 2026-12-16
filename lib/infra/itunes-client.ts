import { parsePodcastDetail, parseTopPodcasts } from "../podcasts/mappers";
import { podcastIdSchema, type Podcast, type PodcastDetail } from "../podcasts/schemas";

const APPLE_BASE_URL = "https://itunes.apple.com";
const TOP_PODCASTS_PATH = "/us/rss/toppodcasts/limit=100/genre=1310/json";
/** The lookup API returns at most 200 episodes. */
const EPISODE_LIMIT = 200;

export type ItunesClientOptions = {
  /** Overrides `ITUNES_API_BASE_URL` and the Apple default (used by tests). */
  baseUrl?: string;
  fetchFn?: typeof fetch;
  /** Server only: how long Next.js may reuse the response (ADR-0010). */
  revalidateSeconds?: number;
};

function resolveBaseUrl(options: ItunesClientOptions): string {
  // Only set on the server in end-to-end tests; undefined in the browser bundle.
  return options.baseUrl ?? process.env.ITUNES_API_BASE_URL ?? APPLE_BASE_URL;
}

async function getJson(url: string, options: ItunesClientOptions): Promise<unknown> {
  const fetchFn = options.fetchFn ?? fetch;
  const init =
    options.revalidateSeconds === undefined
      ? undefined
      : { next: { revalidate: options.revalidateSeconds } };
  const response = await fetchFn(url, init);
  if (!response.ok) {
    throw new Error(`iTunes request failed with status ${response.status}`);
  }
  return response.json();
}

/** The 100 most popular music podcasts. */
export async function fetchTopPodcasts(options: ItunesClientOptions = {}): Promise<Podcast[]> {
  const json = await getJson(`${resolveBaseUrl(options)}${TOP_PODCASTS_PATH}`, options);
  return parseTopPodcasts(json);
}

/** A podcast's episode count and up to 200 episodes. Rejects ids that are not all digits. */
export async function fetchPodcastDetail(
  podcastId: string,
  options: ItunesClientOptions = {},
): Promise<PodcastDetail> {
  const id = podcastIdSchema.parse(podcastId);
  const query = `id=${id}&media=podcast&entity=podcastEpisode&limit=${EPISODE_LIMIT}`;
  const json = await getJson(`${resolveBaseUrl(options)}/lookup?${query}`, options);
  return parsePodcastDetail(json, id);
}
