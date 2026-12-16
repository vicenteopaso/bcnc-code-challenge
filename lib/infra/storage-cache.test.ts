import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  pruneCacheEntries,
  readCacheEntry,
  writeCacheEntry,
  type StorageLike,
} from "./storage-cache";

const schema = z.array(z.string());

function memoryStorage(initial: Record<string, string> = {}): StorageLike & {
  data: Record<string, string>;
} {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

// REQ-0002-03
describe("storage cache", () => {
  it("round-trips an entry with its fetch time", () => {
    const storage = memoryStorage();

    writeCacheEntry("k", ["a"], 123, storage);

    expect(readCacheEntry("k", schema, storage)).toEqual({ fetchedAt: 123, data: ["a"] });
  });

  it("returns undefined for a missing key", () => {
    expect(readCacheEntry("missing", schema, memoryStorage())).toBeUndefined();
  });

  it.each([
    ["invalid JSON", "{not json"],
    ["wrong shape", JSON.stringify({ hello: "world" })],
    ["data failing the schema", JSON.stringify({ fetchedAt: 1, data: [1, 2] })],
    ["non-numeric timestamp", JSON.stringify({ fetchedAt: "1", data: ["a"] })],
    ["a JSON primitive", "42"],
  ])("discards a corrupt entry: %s", (_name, raw) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const storage = memoryStorage({ k: raw });

    expect(readCacheEntry("k", schema, storage)).toBeUndefined();
    expect(storage.data).not.toHaveProperty("k");
    expect(warn).toHaveBeenCalledOnce();
  });

  it("does nothing when storage is unavailable", () => {
    expect(() => writeCacheEntry("k", ["a"], 1, null)).not.toThrow();
    expect(readCacheEntry("k", schema, null)).toBeUndefined();
  });

  it("logs and carries on when the write fails (for example, quota exceeded)", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const storage = memoryStorage();
    storage.setItem = () => {
      throw new Error("QuotaExceededError");
    };

    expect(() => writeCacheEntry("k", ["a"], 1, storage)).not.toThrow();
    expect(warn).toHaveBeenCalledOnce();
  });

  it("uses window.localStorage by default in the browser", () => {
    window.localStorage.clear();

    writeCacheEntry("default-key", ["x"], 5);

    expect(readCacheEntry("default-key", schema)).toEqual({ fetchedAt: 5, data: ["x"] });
    window.localStorage.clear();
  });

  it("treats blocked localStorage access as unavailable", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new Error("SecurityError");
    });

    expect(readCacheEntry("k", schema)).toBeUndefined();
    expect(() => writeCacheEntry("k", ["a"], 1)).not.toThrow();
    expect(warn).toHaveBeenCalled();
  });
});

// REQ-0009-05
describe("pruneCacheEntries", () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it("removes only this app's entries that are not current", () => {
    window.localStorage.setItem("app:old:v1", "1");
    window.localStorage.setItem("app:old:v2", "2");
    window.localStorage.setItem("app:current", "3");
    window.localStorage.setItem("other-site-key", "4");

    const removed = pruneCacheEntries("app:", (key) => key === "app:current");

    expect(removed).toBe(2);
    expect(window.localStorage.getItem("app:old:v1")).toBeNull();
    expect(window.localStorage.getItem("app:old:v2")).toBeNull();
    expect(window.localStorage.getItem("app:current")).toBe("3");
    expect(window.localStorage.getItem("other-site-key")).toBe("4");
  });

  it("does nothing when storage is unavailable", () => {
    expect(pruneCacheEntries("app:", () => false, null)).toBe(0);
  });

  it("logs and carries on when listing the keys fails", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const storage = {
      get length(): number {
        throw new Error("SecurityError");
      },
      key: () => null,
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };

    expect(pruneCacheEntries("app:", () => false, storage)).toBe(0);
    expect(warn).toHaveBeenCalledOnce();
  });
});
