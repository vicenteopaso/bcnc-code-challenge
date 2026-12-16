"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { usePruneStaleCache, useTopPodcasts } from "@/app/hooks/use-podcasts";
import type { Podcast } from "@/lib/podcasts/schemas";
import type { ResourceStatus } from "@/app/hooks/use-cached-resource";

export type CatalogState = {
  podcasts: Podcast[] | undefined;
  status: ResourceStatus;
};

const CatalogContext = createContext<CatalogState | null>(null);

/** Holds the top-100 list for every view, so the podcast sidebar can read its description. */
export function CatalogProvider({
  initialPodcasts,
  children,
}: {
  initialPodcasts?: Podcast[];
  children: ReactNode;
}) {
  usePruneStaleCache();
  const { data, status } = useTopPodcasts(initialPodcasts);
  const value = useMemo(() => ({ podcasts: data, status }), [data, status]);
  return <CatalogContext value={value}>{children}</CatalogContext>;
}

export function useCatalog(): CatalogState {
  const value = useContext(CatalogContext);
  if (value === null) {
    throw new Error("useCatalog must be used within a CatalogProvider");
  }
  return value;
}
