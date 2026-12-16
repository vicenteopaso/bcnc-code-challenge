import { describe, expect, it } from "vitest";
import { filterPodcasts } from "./filter";
import type { Podcast } from "./schemas";

const make = (id: string, title: string, author: string): Podcast => ({
  id,
  title,
  author,
  image: "",
  summary: "",
});

const podcasts = [
  make("1", "All Songs Considered", "NPR"),
  make("2", "Café Tacvba Radio", "Juan"),
  make("3", "Song Exploder", "Hrishikesh Hirway"),
];

// REQ-0002-07
describe("filterPodcasts", () => {
  it("returns everything for an empty or blank query", () => {
    expect(filterPodcasts(podcasts, "")).toEqual(podcasts);
    expect(filterPodcasts(podcasts, "   ")).toEqual(podcasts);
  });

  it("matches the title, ignoring case", () => {
    expect(filterPodcasts(podcasts, "songs").map((p) => p.id)).toEqual(["1"]);
  });

  it("matches the author", () => {
    expect(filterPodcasts(podcasts, "npr").map((p) => p.id)).toEqual(["1"]);
  });

  it("ignores accents in both the query and the data", () => {
    expect(filterPodcasts(podcasts, "cafe").map((p) => p.id)).toEqual(["2"]);
    expect(filterPodcasts(podcasts, "café").map((p) => p.id)).toEqual(["2"]);
  });

  it("returns nothing when nothing matches", () => {
    expect(filterPodcasts(podcasts, "zzz")).toEqual([]);
  });
});
