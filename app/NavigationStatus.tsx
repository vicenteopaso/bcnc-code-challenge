"use client";

import { NavigationIndicator } from "./components/NavigationIndicator";
import { useNavigationPending } from "./hooks/use-navigation-pending";

/** Connects the pending-navigation hook to the presentational indicator for the header slot. */
export function NavigationStatus() {
  return <NavigationIndicator active={useNavigationPending()} />;
}
