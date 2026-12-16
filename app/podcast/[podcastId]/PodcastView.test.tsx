import { render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CatalogProvider } from "@/app/providers/CatalogProvider";
import type { Podcast, PodcastDetail } from "@/lib/podcasts/schemas";
import { PodcastView } from "./PodcastView";

const podcasts: Podcast[] = [
  {
    id: "111",
    title: "Alpha Radio",
    author: "Ana",
    image: "https://example.test/a.jpg",
    summary: "Songs, dissected.",
  },
];
const detail: PodcastDetail = {
  id: "111",
  episodeCount: 66,
  title: "Detail title",
  author: "Detail author",
  image: "https://example.test/d.jpg",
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

function renderView(options: {
  catalog?: Podcast[];
  podcastId?: string;
  initialDetail?: PodcastDetail;
}) {
  return render(
    <CatalogProvider initialPodcasts={options.catalog}>
      <PodcastView podcastId={options.podcastId ?? "111"} initialDetail={options.initialDetail} />
    </CatalogProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

// REQ-0004-01 to REQ-0004-06
describe("PodcastView", () => {
  it("shows the catalog podcast in the sidebar, the count and the episode table", async () => {
    renderView({ catalog: podcasts, initialDetail: detail });

    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1, name: "Alpha Radio" })).toBeInTheDocument(),
    );
    expect(screen.getByText("Ana")).toBeInTheDocument();
    expect(screen.getByText("Songs, dissected.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Episodes: 66" })).toBeInTheDocument();
    const row = screen.getByRole("row", { name: /Episode One/ });
    expect(within(row).getByRole("link", { name: "Episode One" })).toHaveAttribute(
      "href",
      "/podcast/111/episode/5001",
    );
    expect(within(row).getByText("1/3/2016")).toBeInTheDocument();
    expect(within(row).getByText("14:00")).toBeInTheDocument();
  });

  // REQ-0004-11
  it("offers a way back to the podcast list", () => {
    renderView({ catalog: podcasts, initialDetail: detail });

    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByRole("link", { name: "Podcasts" })).toHaveAttribute("href", "/");
    expect(within(nav).getByText("Alpha Radio")).toHaveAttribute("aria-current", "page");
  });

  it("says how many episodes are shown when the total is larger", () => {
    renderView({ catalog: podcasts, initialDetail: detail });

    expect(screen.getByText("Showing the 1 most recent.")).toBeInTheDocument();
  });

  it("does not show the note when every episode is listed", () => {
    renderView({ catalog: podcasts, initialDetail: { ...detail, episodeCount: 1 } });

    expect(screen.queryByText(/most recent/)).not.toBeInTheDocument();
  });

  it("falls back to the detail's title, author and artwork outside the catalog", () => {
    const { container } = renderView({ initialDetail: detail });

    expect(screen.getByRole("heading", { level: 1, name: "Detail title" })).toBeInTheDocument();
    expect(screen.getByText("Detail author")).toBeInTheDocument();
    expect(container.querySelector("img")?.getAttribute("src")).toContain(
      encodeURIComponent("https://example.test/d.jpg"),
    );
  });

  it("uses a generic title while neither the catalog nor the detail is known", () => {
    renderView({ podcastId: "999" });

    expect(screen.getByRole("heading", { level: 1, name: "Podcast 999" })).toBeInTheDocument();
  });

  it("announces loading while the detail is on its way", () => {
    renderView({ catalog: podcasts });

    expect(screen.getByRole("status")).toHaveTextContent("Loading episodes…");
  });

  it("says when there are no episodes", async () => {
    renderView({ catalog: podcasts, initialDetail: { ...detail, episodeCount: 0, episodes: [] } });

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("No episodes available."),
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
