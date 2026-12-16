import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { PodcastDetail } from "@/lib/podcasts/schemas";
import { EpisodeView } from "./EpisodeView";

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
});

// REQ-0002-08
describe("EpisodeView", () => {
  it("shows the episode title and a link back to the podcast", () => {
    render(<EpisodeView podcastId="111" episodeId="5001" initialDetail={detail} />);

    expect(screen.getByRole("heading", { level: 1, name: "Episode One" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to the podcast" })).toHaveAttribute(
      "href",
      "/podcast/111",
    );
  });

  it("falls back to a generic heading when the episode is unknown", () => {
    render(<EpisodeView podcastId="111" episodeId="404" initialDetail={detail} />);

    expect(screen.getByRole("heading", { level: 1, name: "Episode 404" })).toBeInTheDocument();
  });
});
