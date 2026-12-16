import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Podcast } from "@/lib/podcasts/schemas";
import { PodcastCard } from "./PodcastCard";

const podcast: Podcast = {
  id: "111",
  title: "Alpha Radio",
  author: "Ana",
  image: "https://example.test/a.jpg",
  summary: "",
};

// REQ-0003-01
describe("PodcastCard", () => {
  it("has one link to the podcast named by its title, and shows the author", () => {
    render(<PodcastCard podcast={podcast} />);

    expect(screen.getByRole("link", { name: "Alpha Radio" })).toHaveAttribute(
      "href",
      "/podcast/111",
    );
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByText("Ana")).toBeInTheDocument();
  });

  // REQ-0003-06
  it("renders decorative artwork with dimensions, lazy by default", () => {
    const { container } = render(<PodcastCard podcast={podcast} />);

    const image = container.querySelector("img");
    // next/image serves the artwork through its optimizer, passing the original URL along.
    expect(image?.getAttribute("src")).toContain(encodeURIComponent("https://example.test/a.jpg"));
    expect(image).toHaveAttribute("alt", "");
    expect(image).toHaveAttribute("width", "200");
    expect(image).toHaveAttribute("height", "200");
    expect(image).toHaveAttribute("loading", "lazy");
  });

  it("renders an empty placeholder instead of an image when there is no artwork", () => {
    const { container } = render(<PodcastCard podcast={{ ...podcast, image: "" }} />);

    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("link", { name: "Alpha Radio" })).toBeInTheDocument();
  });

  it("loads the artwork immediately when eager", () => {
    const { container } = render(<PodcastCard podcast={podcast} eager />);

    expect(container.querySelector("img")).toHaveAttribute("loading", "eager");
  });
});
