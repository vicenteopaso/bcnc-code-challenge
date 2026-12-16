import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CatalogProvider } from "@/app/providers/CatalogProvider";
import type { Podcast, PodcastDetail } from "@/lib/podcasts/schemas";
import { PodcastView } from "./PodcastView";

const podcasts: Podcast[] = [
  { id: "111", title: "Alpha Radio", author: "Ana", image: "", summary: "Songs, dissected." },
];
const detail: PodcastDetail = {
  id: "111",
  episodeCount: 66,
  episodes: [
    {
      id: "5001",
      title: "Episode One",
      releaseDate: "2016-03-01T08:00:00Z",
      durationMs: 840000,
      description: "",
    },
  ],
};

beforeEach(() => {
  window.localStorage.clear();
});

// REQ-0002-08
describe("PodcastView", () => {
  it("shows the podcast, its episode count and episodes with links, date and duration", async () => {
    render(
      <CatalogProvider initialPodcasts={podcasts}>
        <PodcastView podcastId="111" initialDetail={detail} />
      </CatalogProvider>,
    );

    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1, name: "Alpha Radio" })).toBeInTheDocument(),
    );
    expect(screen.getByText("by Ana")).toBeInTheDocument();
    expect(screen.getByText("Songs, dissected.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Episodes: 66" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Episode One" })).toHaveAttribute(
      "href",
      "/podcast/111/episode/5001",
    );
    expect(screen.getByRole("listitem")).toHaveTextContent("1/3/2016 14:00");
  });

  it("falls back to a generic heading while the catalog has no match", () => {
    render(
      <CatalogProvider>
        <PodcastView podcastId="999" />
      </CatalogProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Podcast 999" })).toBeInTheDocument();
  });
});
