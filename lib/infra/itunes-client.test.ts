import { describe, expect, it, vi } from "vitest";
import { fetchPodcastDetail, fetchTopPodcasts } from "./itunes-client";

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "text/javascript" } });

const feedBody = {
  feed: {
    entry: [
      {
        "im:name": { label: "Song Exploder" },
        "im:image": [{ label: "img.png" }],
        summary: { label: "About" },
        "im:artist": { label: "Hirway" },
        id: { attributes: { "im:id": "1" } },
      },
    ],
  },
};
const lookupBody = {
  results: [
    { kind: "podcast", trackCount: 3 },
    {
      wrapperType: "podcastEpisode",
      trackId: 9,
      trackName: "E",
      releaseDate: "2016-03-01T00:00:00Z",
    },
  ],
};

// REQ-0002-02
describe("fetchTopPodcasts", () => {
  it("requests the top-100 music feed from Apple and maps it", async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse(feedBody));

    const podcasts = await fetchTopPodcasts({ fetchFn });

    expect(fetchFn).toHaveBeenCalledWith(
      "https://itunes.apple.com/us/rss/toppodcasts/limit=100/genre=1310/json",
      undefined,
    );
    expect(podcasts).toEqual([
      { id: "1", title: "Song Exploder", author: "Hirway", image: "img.png", summary: "About" },
    ]);
  });

  it("uses a custom base URL and passes the revalidate window to fetch", async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse(feedBody));

    await fetchTopPodcasts({ fetchFn, baseUrl: "http://localhost:3101", revalidateSeconds: 86400 });

    expect(fetchFn).toHaveBeenCalledWith(
      "http://localhost:3101/us/rss/toppodcasts/limit=100/genre=1310/json",
      { next: { revalidate: 86400 } },
    );
  });

  it("throws on a non-OK status without leaking the URL", async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse({}, 503));

    await expect(fetchTopPodcasts({ fetchFn })).rejects.toThrow(
      "iTunes request failed with status 503",
    );
  });

  it("throws on a malformed body", async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse({ nope: true }));

    await expect(fetchTopPodcasts({ fetchFn })).rejects.toThrow();
  });
});

describe("fetchPodcastDetail", () => {
  it("requests up to 200 episodes and maps the result", async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse(lookupBody));

    const detail = await fetchPodcastDetail("934552872", { fetchFn });

    expect(fetchFn).toHaveBeenCalledWith(
      "https://itunes.apple.com/lookup?id=934552872&media=podcast&entity=podcastEpisode&limit=200",
      undefined,
    );
    expect(detail.episodeCount).toBe(3);
    expect(detail.episodes).toHaveLength(1);
  });

  it.each(["abc", "12; DROP", "", "1/2", "../x"])(
    "rejects the invalid id %j without fetching",
    async (id) => {
      const fetchFn = vi.fn();

      await expect(fetchPodcastDetail(id, { fetchFn })).rejects.toThrow();
      expect(fetchFn).not.toHaveBeenCalled();
    },
  );
});
