import { describe, expect, it } from "vitest";
import { formatDate, formatDuration } from "./format";

// REQ-0002-07
describe("formatDuration", () => {
  it.each([
    [0, "0:00"],
    [14 * 60_000, "14:00"],
    [(15 * 60 + 3) * 1000, "15:03"],
    [(3600 + 2 * 60 + 3) * 1000, "1:02:03"],
  ])("formats %d ms as %s", (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });

  it("returns an empty string when the duration is unknown or invalid", () => {
    expect(formatDuration(undefined)).toBe("");
    expect(formatDuration(-1)).toBe("");
    expect(formatDuration(Number.NaN)).toBe("");
  });
});

describe("formatDate", () => {
  it("formats as d/m/yyyy in UTC", () => {
    expect(formatDate("2016-03-01T08:00:00Z")).toBe("1/3/2016");
    expect(formatDate("2015-12-17T23:59:59Z")).toBe("17/12/2015");
  });

  it("returns an empty string for an invalid date", () => {
    expect(formatDate("not a date")).toBe("");
  });
});
