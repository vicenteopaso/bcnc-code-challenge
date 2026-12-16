import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PodcastDetail } from "@/lib/podcasts/schemas";
import { CatalogProvider } from "@/app/providers/CatalogProvider";
import EpisodePage from "./page";

const { loadPodcastDetail } = vi.hoisted(() => ({ loadPodcastDetail: vi.fn() }));
vi.mock("@/app/server-data", () => ({ loadPodcastDetail }));

const detail: PodcastDetail = {
  id: "111",
  episodeCount: 1,
  title: "Alpha Radio",
  author: "Ana",
  image: "",
  episodes: [
    { id: "5001", title: "Episode One", releaseDate: "2016-03-01T08:00:00Z", description: "" },
  ],
};

beforeEach(() => {
  window.localStorage.clear();
  vi.clearAllMocks();
});

// REQ-0002-08
describe("EpisodePage", () => {
  it("loads the podcast detail on the server and renders the episode", async () => {
    loadPodcastDetail.mockResolvedValue(detail);

    render(
      <CatalogProvider>
        {await EpisodePage({ params: Promise.resolve({ podcastId: "111", episodeId: "5001" }) })}
      </CatalogProvider>,
    );

    expect(loadPodcastDetail).toHaveBeenCalledWith("111");
    expect(screen.getByRole("heading", { level: 1, name: "Episode One" })).toBeInTheDocument();
  });

  it.each([
    ["abc", "5001"],
    ["111", "xyz"],
  ])("returns the not-found page for ids %s / %s", async (podcastId, episodeId) => {
    await expect(
      EpisodePage({ params: Promise.resolve({ podcastId, episodeId }) }),
    ).rejects.toThrow();
    expect(loadPodcastDetail).not.toHaveBeenCalled();
  });
});
