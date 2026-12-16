import { describe, expect, it } from "vitest";
import {
  isCurrentCacheKey,
  isFresh,
  ONE_DAY_MS,
  podcastCacheKey,
  TOP_PODCASTS_CACHE_KEY,
} from "./cache-policy";

// REQ-0002-04 / AC-0002-02
describe("isFresh", () => {
  const now = 1_000_000_000_000;

  it("is fresh at exactly one day", () => {
    expect(isFresh(now - ONE_DAY_MS, now)).toBe(true);
  });

  it("is stale one millisecond past a day", () => {
    expect(isFresh(now - ONE_DAY_MS - 1, now)).toBe(false);
  });

  it("is fresh when just fetched", () => {
    expect(isFresh(now, now)).toBe(true);
  });

  it("is stale when the timestamp is in the future", () => {
    expect(isFresh(now + 1, now)).toBe(false);
  });

  it("honours a custom ttl", () => {
    expect(isFresh(now - 1001, now, 1000)).toBe(false);
  });
});

// REQ-0009-05
describe("cache keys", () => {
  it("builds the current keys", () => {
    expect(TOP_PODCASTS_CACHE_KEY).toBe("podcaster:top-podcasts:v2");
    expect(podcastCacheKey("42")).toBe("podcaster:podcast:42:v3");
  });

  it.each([
    ["podcaster:top-podcasts:v2", true],
    ["podcaster:podcast:42:v3", true],
    ["podcaster:top-podcasts:v1", false],
    ["podcaster:podcast:42:v2", false],
    ["podcaster:podcast::v3", false],
    ["podcaster:something-else", false],
  ])("%s is current: %s", (key, current) => {
    expect(isCurrentCacheKey(key)).toBe(current);
  });
});
