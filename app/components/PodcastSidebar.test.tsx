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

  it("links the artwork and title when given an href", () => {
    render(<PodcastSidebar {...props} href="/podcast/42" />);

    expect(screen.getByRole("link", { name: "Song Exploder" })).toHaveAttribute(
      "href",
      "/podcast/42",
    );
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
