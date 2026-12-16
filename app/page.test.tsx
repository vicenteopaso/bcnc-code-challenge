import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CatalogProvider } from "@/app/providers/CatalogProvider";
import type { Podcast } from "@/lib/podcasts/schemas";
import HomePage from "./page";

const podcasts: Podcast[] = [
  { id: "111", title: "Alpha Radio", author: "Ana", image: "", summary: "" },
  { id: "222", title: "Beta Beats", author: "Ben", image: "", summary: "" },
];

beforeEach(() => {
  window.localStorage.clear();
});

// REQ-0002-08
describe("HomePage", () => {
  it("renders the heading and a link to each podcast", async () => {
    render(
      <CatalogProvider initialPodcasts={podcasts}>
        <HomePage />
      </CatalogProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Top 100 podcasts" })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Alpha Radio" })).toHaveAttribute(
        "href",
        "/podcast/111",
      ),
    );
    expect(screen.getByRole("link", { name: "Beta Beats" })).toHaveAttribute(
      "href",
      "/podcast/222",
    );
  });

  it("renders an empty list while there is no data", () => {
    render(
      <CatalogProvider>
        <HomePage />
      </CatalogProvider>,
    );

    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
