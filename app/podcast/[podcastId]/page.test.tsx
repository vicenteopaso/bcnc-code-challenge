import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PodcastDetail } from "@/lib/podcasts/schemas";
import PodcastPage from "./page";

const { loadPodcastDetail } = vi.hoisted(() => ({ loadPodcastDetail: vi.fn() }));
vi.mock("@/app/server-data", () => ({ loadPodcastDetail }));
vi.mock("@/app/providers/CatalogProvider", () => ({
  useCatalog: () => ({ podcasts: undefined, status: "ready" }),
}));

const detail: PodcastDetail = {
  id: "111",
  episodeCount: 2,
  title: "Alpha Radio",
  author: "Ana",
  image: "",
  episodes: [],
};

beforeEach(() => {
  window.localStorage.clear();
  vi.clearAllMocks();
});

// REQ-0002-08 / AC-0002-04
describe("PodcastPage", () => {
  it("loads the detail on the server and renders the view", async () => {
    loadPodcastDetail.mockResolvedValue(detail);

    render(await PodcastPage({ params: Promise.resolve({ podcastId: "111" }) }));

    expect(loadPodcastDetail).toHaveBeenCalledWith("111");
    expect(screen.getByRole("heading", { level: 2, name: "Episodes: 2" })).toBeInTheDocument();
  });

  it("returns the not-found page for an invalid podcast id without loading", async () => {
    await expect(PodcastPage({ params: Promise.resolve({ podcastId: "abc" }) })).rejects.toThrow();
    expect(loadPodcastDetail).not.toHaveBeenCalled();
  });
});
