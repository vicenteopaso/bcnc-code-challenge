import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CatalogProvider } from "@/app/providers/CatalogProvider";
import type { Podcast, PodcastDetail } from "@/lib/podcasts/schemas";
import { EpisodeView } from "./EpisodeView";

const podcasts: Podcast[] = [
  { id: "111", title: "Alpha Radio", author: "Ana", image: "", summary: "Songs, dissected." },
];
const detail: PodcastDetail = {
  id: "111",
  episodeCount: 2,
  title: "Alpha Radio",
  author: "Ana",
  image: "",
  episodes: [
    {
      id: "5001",
      title: "Episode One",
      releaseDate: "2016-03-01T08:00:00Z",
      durationMs: 840000,
      description: "<p>Hello <strong>world</strong></p><script>window.__pwned = true</script>",
      audioUrl: "https://audio.example.test/5001.mp3",
    },
    { id: "5002", title: "Episode Two", releaseDate: "2016-02-18T08:00:00Z", description: "" },
  ],
};

function renderView(episodeId: string, initialDetail?: PodcastDetail) {
  return render(
    <CatalogProvider initialPodcasts={podcasts}>
      <EpisodeView podcastId="111" episodeId={episodeId} initialDetail={initialDetail} />
    </CatalogProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

// REQ-0005-01 to REQ-0005-07
describe("EpisodeView", () => {
  it("shows the title, the date and duration line and the sanitized description", () => {
    const { container } = renderView("5001", detail);

    expect(screen.getByRole("heading", { level: 1, name: "Episode One" })).toBeInTheDocument();
    expect(screen.getByText("1/3/2016 · 14:00")).toBeInTheDocument();
    expect(screen.getByText("world").tagName).toBe("STRONG");
    expect(container.querySelector("script")).toBeNull();
    expect((window as unknown as { __pwned?: boolean }).__pwned).toBeUndefined();
  });

  it("renders a native audio player that loads only metadata", () => {
    const { container } = renderView("5001", detail);

    const audio = container.querySelector("audio");
    expect(audio).toHaveAttribute("src", "https://audio.example.test/5001.mp3");
    expect(audio).toHaveAttribute("controls");
    expect(audio).toHaveAttribute("preload", "metadata");
  });

  it("logs an audio error through the shared helper", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = renderView("5001", detail);

    fireEvent.error(container.querySelector("audio") as HTMLAudioElement);

    expect(error).toHaveBeenCalled();
  });

  it("says audio is not available when the episode has no audio URL", () => {
    const { container } = renderView("5002", detail);

    expect(screen.getByText("Audio not available.")).toBeInTheDocument();
    expect(container.querySelector("audio")).toBeNull();
  });

  it("has a breadcrumb back to the list and the podcast, ending at the episode", () => {
    renderView("5001", detail);

    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByRole("link", { name: "Podcasts" })).toHaveAttribute("href", "/");
    expect(within(nav).getByRole("link", { name: "Alpha Radio" })).toHaveAttribute(
      "href",
      "/podcast/111",
    );
    expect(within(nav).getByText("Episode One")).toHaveAttribute("aria-current", "page");
  });

  // REQ-0005-02, REQ-0009-01: image, title and author link back to the podcast.
  it("links the sidebar back to the podcast", () => {
    renderView("5001", detail);

    const sidebar = screen.getByRole("complementary", { name: "About this podcast" });
    expect(within(sidebar).getByRole("link", { name: "Alpha Radio Ana" })).toHaveAttribute(
      "href",
      "/podcast/111",
    );
    expect(within(sidebar).getByText("Songs, dissected.")).toBeInTheDocument();
  });

  it("says when the episode is not among the loaded episodes", () => {
    renderView("404", detail);

    expect(
      screen.getByRole("heading", { level: 1, name: "Episode not found." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Alpha Radio" })).toHaveAttribute(
      "href",
      "/podcast/111",
    );
  });

  it("announces loading while the detail is on its way", () => {
    renderView("5001");

    expect(screen.getByRole("status")).toHaveTextContent("Loading episode…");
  });
});
