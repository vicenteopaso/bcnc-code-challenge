import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
    // REQ-0009-02
    expect(screen.getByText("Author: Ana")).toBeInTheDocument();
  });

  // REQ-0009-02
  it("shows no author line when the author is unknown", () => {
    render(<PodcastCard podcast={{ ...podcast, author: "" }} />);

    expect(screen.queryByText(/Author:/)).not.toBeInTheDocument();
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

// REQ-0008-08
describe("PodcastCard reveal", () => {
  let observe: IntersectionObserverCallback | undefined;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          observe = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    observe = undefined;
  });

  const enterView = () =>
    act(() => {
      observe?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

  it("stays hidden until it is in view", () => {
    const { container } = render(<PodcastCard podcast={podcast} />);

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(container.querySelector("article")).toHaveAttribute("data-revealed", "false");
  });

  it("stays hidden in view until the artwork has loaded, then reveals", () => {
    const { container } = render(<PodcastCard podcast={podcast} />);
    enterView();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(container.querySelector("article")).toHaveAttribute("data-revealed", "false");

    act(() => {
      container.querySelector("img")?.dispatchEvent(new Event("load"));
      vi.advanceTimersByTime(700);
    });

    expect(container.querySelector("article")).toHaveAttribute("data-revealed", "true");
  });

  it("reveals when the artwork fails to load", () => {
    const { container } = render(<PodcastCard podcast={podcast} />);
    enterView();

    act(() => {
      container.querySelector("img")?.dispatchEvent(new Event("error"));
      vi.advanceTimersByTime(700);
    });

    expect(container.querySelector("article")).toHaveAttribute("data-revealed", "true");
  });

  it("reveals after the timeout when the artwork is very slow", () => {
    const { container } = render(<PodcastCard podcast={podcast} />);
    enterView();

    act(() => {
      vi.advanceTimersByTime(2000 + 700);
    });

    expect(container.querySelector("article")).toHaveAttribute("data-revealed", "true");
  });

  it("reveals a card without artwork as soon as it is in view", () => {
    const { container } = render(<PodcastCard podcast={{ ...podcast, image: "" }} />);
    enterView();

    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(container.querySelector("article")).toHaveAttribute("data-revealed", "true");
  });

  it("reveals when IntersectionObserver is unavailable", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<PodcastCard podcast={{ ...podcast, image: "" }} />);

    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(container.querySelector("article")).toHaveAttribute("data-revealed", "true");
  });

  it("reports once when it has been revealed", () => {
    const onRevealed = vi.fn();
    const { container } = render(<PodcastCard podcast={podcast} onRevealed={onRevealed} />);
    enterView();
    expect(onRevealed).not.toHaveBeenCalled();

    act(() => {
      container.querySelector("img")?.dispatchEvent(new Event("load"));
      vi.advanceTimersByTime(700);
    });

    expect(onRevealed).toHaveBeenCalledTimes(1);
  });
});
