"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { ZodType } from "zod";
import { isFresh } from "@/lib/cache-policy";
import { logError } from "@/lib/error-logging";
import { readCacheEntry, writeCacheEntry } from "@/lib/infra/storage-cache";

export type ResourceStatus = "loading" | "ready" | "error";

export type CachedResource<T> = {
  data: T | undefined;
  status: ResourceStatus;
};

export type CachedResourceOptions<T> = {
  /** localStorage key; include a version suffix so a schema change can invalidate old entries. */
  key: string;
  schema: ZodType<T>;
  /** Loads the data from the network. Only called when nothing fresh is cached and no initial data exists. */
  load: () => Promise<T>;
  /** Data delivered by the server render. Seeds the cache when nothing fresh is stored. */
  initialData?: T;
};

/**
 * Cache-first data hook (ADR-0010). A fresh localStorage entry (at most one day old) is used
 * without any request. Otherwise the server-provided `initialData` seeds the cache; with no
 * initial data, `load` fetches from the browser and the result is cached.
 */
export function useCachedResource<T>({
  key,
  schema,
  load,
  initialData,
}: CachedResourceOptions<T>): CachedResource<T> {
  const [resource, setResource] = useState<CachedResource<T>>({
    data: initialData,
    status: initialData === undefined ? "loading" : "ready",
  });
  const runLoad = useEffectEvent(load);

  useEffect(() => {
    let cancelled = false;

    async function resolve(): Promise<T> {
      const now = Date.now();
      const cached = readCacheEntry(key, schema);
      if (cached && isFresh(cached.fetchedAt, now)) return cached.data;

      if (initialData !== undefined) {
        writeCacheEntry(key, initialData, now);
        return initialData;
      }

      const data = await runLoad();
      writeCacheEntry(key, data, Date.now());
      return data;
    }

    resolve()
      .then((data) => {
        if (!cancelled) setResource({ data, status: "ready" });
      })
      .catch((error: unknown) => {
        logError(error, { context: "use-cached-resource", key });
        if (!cancelled) setResource({ data: undefined, status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [key, schema, initialData]);

  return resource;
}
