import { z, type ZodType } from "zod";
import { logWarning } from "../error-logging";

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type CacheEntry<T> = { fetchedAt: number; data: T };

/** The browser's localStorage, or null on the server or when access is blocked. */
function defaultStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch (error) {
    logWarning("localStorage is unavailable", {
      context: "storage-cache",
      reason: error instanceof Error ? error.message : "unknown",
    });
    return null;
  }
}

/**
 * Reads a cached entry. Returns undefined when storage is unavailable (pass `null`), the key is
 * missing, or the stored value is not valid JSON or does not match the schema (a corrupt entry
 * is removed). Omit `storage` to use the browser's localStorage.
 */
export function readCacheEntry<T>(
  key: string,
  schema: ZodType<T>,
  storage: StorageLike | null = defaultStorage(),
): CacheEntry<T> | undefined {
  if (!storage) return undefined;
  const raw = storage.getItem(key);
  if (raw === null) return undefined;

  try {
    const parsed = z.object({ fetchedAt: z.number(), data: schema }).safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
  } catch {
    // Invalid JSON is handled like any other corrupt entry below.
  }

  logWarning("Discarded a corrupt cache entry", { context: "storage-cache", key });
  storage.removeItem(key);
  return undefined;
}

/** Stores data with its fetch time. Does nothing when storage is unavailable or full. */
export function writeCacheEntry<T>(
  key: string,
  data: T,
  fetchedAt: number,
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify({ fetchedAt, data } satisfies CacheEntry<T>));
  } catch (error) {
    logWarning("Could not write the cache entry", {
      context: "storage-cache",
      key,
      reason: error instanceof Error ? error.message : "unknown",
    });
  }
}
