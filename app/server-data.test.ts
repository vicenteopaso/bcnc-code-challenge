import { afterEach, describe, expect, it, vi } from "vitest";
import { loadPodcastDetail, loadTopPodcasts } from "./server-data";

const { fetchTopPodcasts, fetchPodcastDetail } = vi.hoisted(() => ({
  fetchTopPodcasts: vi.fn(),
  fetchPodcastDetail: vi.fn(),
}));
vi.mock("@/lib/infra/itunes-client", () => ({ fetchTopPodcasts, fetchPodcastDetail }));

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

// REQ-0002-02 / ADR-0010
describe("server loaders", () => {
  it("load with a one-day revalidate window", async () => {
    fetchTopPodcasts.mockResolvedValue([]);
    fetchPodcastDetail.mockResolvedValue({
      id: "7",
      episodeCount: 0,
      title: "Alpha Radio",
      author: "Ana",
      image: "",
      episodes: [],
    });

    await loadTopPodcasts();
    await loadPodcastDetail("7");

    expect(fetchTopPodcasts).toHaveBeenCalledWith({ revalidateSeconds: 86400 });
    expect(fetchPodcastDetail).toHaveBeenCalledWith("7", { revalidateSeconds: 86400 });
  });

  it("log and return undefined instead of throwing when a fetch fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchTopPodcasts.mockRejectedValue(new Error("down"));
    fetchPodcastDetail.mockRejectedValue(new Error("down"));

    await expect(loadTopPodcasts()).resolves.toBeUndefined();
    await expect(loadPodcastDetail("7")).resolves.toBeUndefined();
    expect(error).toHaveBeenCalledTimes(2);
  });
});
