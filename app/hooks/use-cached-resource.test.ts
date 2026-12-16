import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { ONE_DAY_MS } from "@/lib/cache-policy";
import { useCachedResource } from "./use-cached-resource";

const KEY = "test:resource:v1";
const schema = z.array(z.string());
const NOW = new Date("2026-12-16T12:00:00Z").getTime();

const store = (data: string[], fetchedAt: number) =>
  window.localStorage.setItem(KEY, JSON.stringify({ fetchedAt, data }));
const stored = () => JSON.parse(window.localStorage.getItem(KEY) ?? "null") as unknown;

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// REQ-0002-05 / AC-0002-03
describe("useCachedResource", () => {
  it("uses a fresh cache entry without loading", async () => {
    store(["cached"], NOW - ONE_DAY_MS);
    const load = vi.fn();

    const { result } = renderHook(() => useCachedResource({ key: KEY, schema, load }));

    await waitFor(() => expect(result.current).toEqual({ data: ["cached"], status: "ready" }));
    expect(load).not.toHaveBeenCalled();
  });

  it("prefers a fresh cache entry over the server data", async () => {
    store(["cached"], NOW - 1000);
    const load = vi.fn();

    const { result } = renderHook(() =>
      useCachedResource({ key: KEY, schema, load, initialData: ["server"] }),
    );

    await waitFor(() => expect(result.current.data).toEqual(["cached"]));
    expect(load).not.toHaveBeenCalled();
  });

  it("renders the server data first and seeds the cache when nothing is stored", async () => {
    const load = vi.fn();

    const { result } = renderHook(() =>
      useCachedResource({ key: KEY, schema, load, initialData: ["server"] }),
    );

    expect(result.current).toEqual({ data: ["server"], status: "ready" });
    await waitFor(() => expect(stored()).toEqual({ fetchedAt: NOW, data: ["server"] }));
    expect(load).not.toHaveBeenCalled();
  });

  it("replaces a stale entry with the server data", async () => {
    store(["old"], NOW - ONE_DAY_MS - 1);

    const { result } = renderHook(() =>
      useCachedResource({ key: KEY, schema, load: vi.fn(), initialData: ["server"] }),
    );

    await waitFor(() => expect(stored()).toEqual({ fetchedAt: NOW, data: ["server"] }));
    expect(result.current.data).toEqual(["server"]);
  });

  it("loads from the network and caches the result when nothing is stored", async () => {
    const load = vi.fn().mockResolvedValue(["fetched"]);

    const { result } = renderHook(() => useCachedResource({ key: KEY, schema, load }));

    expect(result.current).toEqual({ data: undefined, status: "loading" });
    await waitFor(() => expect(result.current).toEqual({ data: ["fetched"], status: "ready" }));
    expect(load).toHaveBeenCalledOnce();
    expect(stored()).toEqual({ fetchedAt: NOW, data: ["fetched"] });
  });

  it("loads again once the entry is more than a day old", async () => {
    store(["old"], NOW - ONE_DAY_MS - 1);
    const load = vi.fn().mockResolvedValue(["new"]);

    const { result } = renderHook(() => useCachedResource({ key: KEY, schema, load }));

    await waitFor(() => expect(result.current.data).toEqual(["new"]));
    expect(load).toHaveBeenCalledOnce();
  });

  it("reports an error and logs it when loading fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const load = vi.fn().mockRejectedValue(new Error("network down"));

    const { result } = renderHook(() => useCachedResource({ key: KEY, schema, load }));

    await waitFor(() => expect(result.current).toEqual({ data: undefined, status: "error" }));
    expect(error).toHaveBeenCalledWith(
      "[use-cached-resource] network down",
      expect.any(String),
      expect.objectContaining({ key: KEY }),
    );
  });

  it("ignores a result that arrives after unmount", async () => {
    let resolveLoad: (value: string[]) => void = () => {};
    const load = vi.fn(() => new Promise<string[]>((resolve) => (resolveLoad = resolve)));

    const { result, unmount } = renderHook(() => useCachedResource({ key: KEY, schema, load }));
    unmount();
    resolveLoad(["late"]);
    await Promise.resolve();

    expect(result.current.status).toBe("loading");
  });

  it("ignores a failure that arrives after unmount", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    let rejectLoad: (reason: Error) => void = () => {};
    const load = vi.fn(() => new Promise<string[]>((_, reject) => (rejectLoad = reject)));

    const { result, unmount } = renderHook(() => useCachedResource({ key: KEY, schema, load }));
    unmount();
    rejectLoad(new Error("late failure"));
    await waitFor(() => expect(error).toHaveBeenCalled());

    expect(result.current.status).toBe("loading");
  });
});
