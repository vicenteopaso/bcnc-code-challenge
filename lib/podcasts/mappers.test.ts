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

const podcastResult = { wrapperType: "track", kind: "podcast", trackCount: 66 };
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
