"use client";

import { useSyncExternalStore } from "react";
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/navigation-status";

/** True while a link navigation is pending (SPEC-0006). No delay: it follows Next's pending state. */
export function useNavigationPending(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
