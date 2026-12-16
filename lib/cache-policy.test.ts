import { describe, expect, it } from "vitest";
import { isFresh, ONE_DAY_MS } from "./cache-policy";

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
