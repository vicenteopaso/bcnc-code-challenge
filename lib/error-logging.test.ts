import { afterEach, describe, expect, it, vi } from "vitest";
import { logError, logWarning } from "./error-logging";

afterEach(() => {
  vi.restoreAllMocks();
});

// REQ-0001-09 / AC-0001-06
describe("logError", () => {
  it("prints the message, the stack trace and the context", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("boom");

    logError(error, { context: "load-list", podcastId: "42" });

    expect(spy).toHaveBeenCalledWith("[load-list] boom", error.stack, {
      context: "load-list",
      podcastId: "42",
    });
  });

  it("normalizes a thrown string", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    logError("plain failure", { context: "x" });

    expect(spy.mock.calls[0]?.[0]).toBe("[x] plain failure");
  });

  it("normalizes a non-Error, non-string value", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    logError({ code: 500 }, { context: "x" });

    expect(spy.mock.calls[0]?.[0]).toBe("[x] Non-Error value thrown");
  });

  it("redacts sensitive metadata keys", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    logError(new Error("e"), { context: "x", apiKey: "k", Authorization: "Bearer t", note: "ok" });

    expect(spy.mock.calls[0]?.[2]).toEqual({
      context: "x",
      apiKey: "[redacted]",
      Authorization: "[redacted]",
      note: "ok",
    });
  });
});

describe("logWarning", () => {
  it("prints the message and the context", () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => {});

    logWarning("stale cache", { context: "cache", ageMs: 1 });

    expect(spy).toHaveBeenCalledWith("[cache] stale cache", { context: "cache", ageMs: 1 });
  });
});
