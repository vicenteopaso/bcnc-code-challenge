import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Episode } from "@/lib/podcasts/schemas";
import { EpisodeTable } from "./EpisodeTable";

const episodes: Episode[] = [
  {
    id: "5001",
    title: "Episode One",
    releaseDate: "2016-03-01T08:00:00Z",
    durationMs: 840000,
    description: "",
  },
  { id: "5002", title: "Episode Two", releaseDate: "2016-02-18T08:00:00Z", description: "" },
];

// REQ-0004-03
describe("EpisodeTable", () => {
  it("has Title, Date and Duration column headers", () => {
    render(<EpisodeTable podcastId="111" episodes={episodes} />);

    expect(screen.getAllByRole("columnheader").map((header) => header.textContent)).toEqual([
      "Title",
      "Date",
      "Duration",
    ]);
  });

  it("renders a row per episode with a link, date and duration", () => {
    render(<EpisodeTable podcastId="111" episodes={episodes} />);

    const row = screen.getByRole("row", { name: /Episode One/ });
    expect(within(row).getByRole("link", { name: "Episode One" })).toHaveAttribute(
      "href",
      "/podcast/111/episode/5001",
    );
    expect(within(row).getByText("1/3/2016")).toBeInTheDocument();
    expect(within(row).getByText("14:00")).toBeInTheDocument();
  });

  it("leaves the duration empty when unknown", () => {
    render(<EpisodeTable podcastId="111" episodes={episodes} />);

    const cells = within(screen.getByRole("row", { name: /Episode Two/ })).getAllByRole("cell");
    expect(cells[2]).toHaveTextContent("");
  });
});

// REQ-0008-10
describe("EpisodeTable row stagger", () => {
  it("gives each row its index for the 25ms entrance stagger", () => {
    render(<EpisodeTable podcastId="111" episodes={episodes} />);

    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map((row) => row.style.getPropertyValue("--row-index"))).toEqual(["0", "1"]);
  });
});
