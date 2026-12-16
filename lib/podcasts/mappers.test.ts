import { afterEach, describe, expect, it, vi } from "vitest";
import { parsePodcastDetail, parseTopPodcasts } from "./mappers";

afterEach(() => {
  vi.restoreAllMocks();
});

const feed = (entry: unknown[]) => ({ feed: { entry } });
const entry = {
  "im:name": { label: "Song Exploder" },
  "im:image": [{ label: "small.png" }, { label: "large.png" }],
  summary: { label: "A podcast" },
  "im:artist": { label: "Hrishikesh Hirway" },
  id: { attributes: { "im:id": "934552872" } },
};

// REQ-0002-01 / AC-0002-01
describe("parseTopPodcasts", () => {
  it("maps feed entries to podcasts using the largest image", () => {
    expect(parseTopPodcasts(feed([entry]))).toEqual([
      {
        id: "934552872",
        title: "Song Exploder",
        author: "Hrishikesh Hirway",
        image: "large.png",
        summary: "A podcast",
      },
    ]);
  });

  it("defaults a missing summary to an empty string", () => {
    expect(parseTopPodcasts(feed([{ ...entry, summary: undefined }]))[0]?.summary).toBe("");
  });

  it("throws on a malformed response", () => {
    expect(() => parseTopPodcasts({ feed: {} })).toThrow();
    expect(() =>
      parseTopPodcasts(feed([{ ...entry, id: { attributes: { "im:id": "abc" } } }])),
    ).toThrow();
  });
});

const podcastResult = {
  wrapperType: "track",
  kind: "podcast",
  trackCount: 66,
  collectionName: "Song Exploder",
  artistName: "Hrishikesh Hirway",
  artworkUrl600: "https://example.com/600.jpg",
};
const episodeResult = {
  wrapperType: "podcastEpisode",
  trackId: 1000807596830,
  trackName: "Wilco - Magnetized",
  releaseDate: "2016-03-01T08:00:00Z",
  trackTimeMillis: 840000,
  description: "<p>Hi</p>",
  episodeUrl: "https://example.com/a.mp3",
};

describe("parsePodcastDetail", () => {
  it("maps the podcast count and episodes", () => {
    expect(parsePodcastDetail({ results: [podcastResult, episodeResult] }, "42")).toEqual({
      id: "42",
      episodeCount: 66,
      title: "Song Exploder",
      author: "Hrishikesh Hirway",
      image: "https://example.com/600.jpg",
      episodes: [
        {
          id: "1000807596830",
          title: "Wilco - Magnetized",
          releaseDate: "2016-03-01T08:00:00Z",
          durationMs: 840000,
          description: "<p>Hi</p>",
          audioUrl: "https://example.com/a.mp3",
        },
      ],
    });
  });

  // REQ-0004-06
  it("defaults the podcast name, author and artwork when the lookup omits them", () => {
    const detail = parsePodcastDetail(
      { results: [{ wrapperType: "track", kind: "podcast", trackCount: 1 }] },
      "42",
    );
    expect(detail).toMatchObject({ title: "", author: "", image: "" });
  });

  it("coerces a string trackCount and defaults a missing description", () => {
    const detail = parsePodcastDetail(
      {
        results: [
          { ...podcastResult, trackCount: "566" },
          { ...episodeResult, description: undefined },
        ],
      },
      "42",
    );
    expect(detail.episodeCount).toBe(566);
    expect(detail.episodes[0]?.description).toBe("");
  });

  it("skips and logs an invalid episode", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const detail = parsePodcastDetail(
      { results: [podcastResult, { wrapperType: "podcastEpisode" }, episodeResult] },
      "42",
    );
    expect(detail.episodes).toHaveLength(1);
    expect(warn).toHaveBeenCalledOnce();
  });

  it("throws when the podcast entry is missing or the envelope is malformed", () => {
    expect(() => parsePodcastDetail({ results: [episodeResult] }, "42")).toThrow(
      "Lookup response has no podcast entry",
    );
    expect(() => parsePodcastDetail({}, "42")).toThrow();
  });
});

// REQ-0008-06
describe("non-breaking spaces from Apple", () => {
  it("normalizes them in feed text", () => {
    const [podcast] = parseTopPodcasts(
      feed([{ ...entry, summary: { label: "EPIC\u00a0Radio\u00a0is\u00a0back" } }]),
    );

    expect(podcast?.summary).toBe("EPIC Radio is back");
  });

  it("normalizes them in episode titles and descriptions", () => {
    const detail = parsePodcastDetail(
      {
        results: [
          { wrapperType: "track", kind: "podcast", trackCount: 1, collectionName: "A\u00a0B" },
          {
            wrapperType: "podcastEpisode",
            trackId: 1,
            trackName: "One\u00a0Two",
            releaseDate: "2026-01-01T00:00:00Z",
            trackTimeMillis: 1000,
            description: "x\u00a0y",
            episodeUrl: "https://example.com/a.mp3",
          },
        ],
      },
      "1",
    );

    expect(detail.title).toBe("A B");
    expect(detail.episodes[0]).toMatchObject({ title: "One Two", description: "x y" });
  });
});
