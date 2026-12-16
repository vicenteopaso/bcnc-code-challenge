import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PodcastSidebar } from "./PodcastSidebar";

const props = {
  title: "Song Exploder",
  author: "Hrishikesh Hirway",
  image: "https://example.test/a.jpg",
  description: "Musicians take apart their songs.",
};

// REQ-0004-01
describe("PodcastSidebar", () => {
  it("shows the title, author, description and decorative artwork", () => {
    const { container } = render(<PodcastSidebar {...props} />);

    expect(screen.getByRole("complementary", { name: "About this podcast" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Song Exploder" })).toBeInTheDocument();
    expect(screen.getByText("Hrishikesh Hirway")).toBeInTheDocument();
    expect(screen.getByText("Musicians take apart their songs.")).toBeInTheDocument();
    const image = container.querySelector("img");
    expect(image?.getAttribute("src")).toContain(encodeURIComponent("https://example.test/a.jpg"));
    expect(image).toHaveAttribute("alt", "");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  // REQ-0009-01: the image, the title and the author all link back to the podcast.
  it("links the artwork, title and author when given an href", () => {
    const { container } = render(<PodcastSidebar {...props} href="/podcast/42" />);

    const link = screen.getByRole("link", { name: "Song Exploder Hrishikesh Hirway" });
    expect(link).toHaveAttribute("href", "/podcast/42");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(link).toContainElement(container.querySelector("img"));
    expect(link).toContainElement(screen.getByText("Song Exploder"));
    expect(link).toContainElement(screen.getByText("Hrishikesh Hirway"));
  });

  it("renders no artwork when there is no image", () => {
    const { container } = render(<PodcastSidebar {...props} image="" />);

    expect(container.querySelector("img")).toBeNull();
  });

  it("omits the description block when there is none", () => {
    render(<PodcastSidebar {...props} description="" />);

    expect(screen.queryByText("Musicians take apart their songs.")).not.toBeInTheDocument();
  });
});
