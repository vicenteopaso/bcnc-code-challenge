import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getSnapshot } from "@/lib/navigation-status";
import { CatalogProvider } from "@/app/providers/CatalogProvider";
import type { Podcast } from "@/lib/podcasts/schemas";
import { HomeView } from "./HomeView";

const podcasts: Podcast[] = [
  { id: "111", title: "Alpha Radio", author: "NPR", image: "", summary: "" },
  { id: "222", title: "Beta Beats", author: "Ben", image: "", summary: "" },
  { id: "333", title: "Café Jazz", author: "Zoë", image: "", summary: "" },
];

function renderHome(initialPodcasts?: Podcast[]) {
  return render(
    <CatalogProvider initialPodcasts={initialPodcasts}>
      <HomeView />
    </CatalogProvider>,
  );
}

function filterBy(value: string) {
  fireEvent.change(screen.getByRole("searchbox", { name: "Filter podcasts" }), {
    target: { value },
  });
}

beforeEach(() => {
  window.localStorage.clear();
});

// REQ-0003-01 to REQ-0003-04
describe("HomeView", () => {
  it("shows every podcast and the full count when the filter is empty", () => {
    renderHome(podcasts);

    expect(screen.getAllByRole("link")).toHaveLength(3);
    expect(screen.getByRole("status")).toHaveTextContent("3 podcasts");
  });

  it("filters by author on every change and updates the count", () => {
    renderHome(podcasts);

    filterBy("npr");

    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/podcast/111",
    ]);
    expect(screen.getByRole("status")).toHaveTextContent("1 podcast");
  });

  it("matches titles ignoring case and accents", () => {
    renderHome(podcasts);

    filterBy("CAFE");

    expect(screen.getByRole("link", { name: "Café Jazz" })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("says so when nothing matches", () => {
    renderHome(podcasts);

    filterBy("zzz");

    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.getByText("No podcasts match your filter.")).toBeInTheDocument();
  });

  it("restores the list when the filter is cleared", () => {
    renderHome(podcasts);
    filterBy("zzz");

    filterBy("");

    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  it("shows the empty state without data", () => {
    renderHome();

    expect(screen.getByText("No podcasts to show.")).toBeInTheDocument();
  });

  it("loads the first cards eagerly and the rest lazily", () => {
    const many = Array.from({ length: 10 }, (_, index) => ({
      id: String(index + 1),
      title: `Podcast ${index + 1}`,
      author: "A",
      image: `https://example.test/${index + 1}.jpg`,
      summary: "",
    }));
    const { container } = renderHome(many);

    const loading = Array.from(container.querySelectorAll("img")).map((img) =>
      img.getAttribute("loading"),
    );
    expect(loading.slice(0, 8)).toEqual(Array(8).fill("eager"));
    expect(loading.slice(8)).toEqual(["lazy", "lazy"]);
  });
});

// REQ-0008-12
describe("HomeView loading bar", () => {
  it("keeps the navigation active while tiles are waiting, and ends it when nothing matches", () => {
    const { unmount } = renderHome(podcasts);
    expect(getSnapshot()).toBe(true);

    filterBy("zzz");
    expect(getSnapshot()).toBe(false);

    unmount();
  });

  it("ends the navigation when the view unmounts", () => {
    const { unmount } = renderHome(podcasts);
    expect(getSnapshot()).toBe(true);

    unmount();

    expect(getSnapshot()).toBe(false);
  });

  it("marks the page as loading until a tile is revealed, for the stylesheet to read", () => {
    const { container, unmount } = renderHome(podcasts);
    expect(container.querySelector("main")).toHaveAttribute("data-loading", "true");

    filterBy("zzz");
    expect(container.querySelector("main")).toHaveAttribute("data-loading", "false");

    unmount();
  });
});
