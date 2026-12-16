import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Podcast, PodcastDetail } from "@/lib/podcasts/schemas";
import { usePodcastDetail, useTopPodcasts } from "./use-podcasts";

const { fetchTopPodcasts, fetchPodcastDetail } = vi.hoisted(() => ({
  fetchTopPodcasts: vi.fn(),
  fetchPodcastDetail: vi.fn(),
}));
vi.mock("@/lib/infra/itunes-client", () => ({ fetchTopPodcasts, fetchPodcastDetail }));

const podcast: Podcast = { id: "1", title: "T", author: "A", image: "i", summary: "s" };
const detail: PodcastDetail = {
  id: "7",
  episodeCount: 1,
  title: "Alpha Radio",
  author: "Ana",
  image: "",
  episodes: [],
};

beforeEach(() => {
  window.localStorage.clear();
  vi.clearAllMocks();
});

// REQ-0002-05
describe("useTopPodcasts", () => {
  it("loads the list from the network and stores it under the list key", async () => {
    fetchTopPodcasts.mockResolvedValue([podcast]);

    const { result } = renderHook(() => useTopPodcasts());

    await waitFor(() => expect(result.current.data).toEqual([podcast]));
    expect(window.localStorage.getItem("podcaster:top-podcasts:v1")).not.toBeNull();
  });
});

describe("usePodcastDetail", () => {
  it("loads one podcast and stores it under a per-podcast key", async () => {
    fetchPodcastDetail.mockResolvedValue(detail);

    const { result } = renderHook(() => usePodcastDetail("7"));

    await waitFor(() => expect(result.current.data).toEqual(detail));
    expect(fetchPodcastDetail).toHaveBeenCalledWith("7");
    expect(window.localStorage.getItem("podcaster:podcast:7:v2")).not.toBeNull();
  });
});
