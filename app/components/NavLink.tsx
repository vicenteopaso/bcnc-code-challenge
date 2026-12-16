"use client";

import Link, { useLinkStatus } from "next/link";
import { useEffect, type ComponentProps } from "react";
import { beginNavigation } from "@/lib/navigation-status";

/** Counts its link as a pending navigation while Next reports it pending. Renders nothing. */
function PendingReporter() {
  const { pending } = useLinkStatus();

  useEffect(() => {
    if (!pending) return undefined;
    return beginNavigation();
  }, [pending]);

  return null;
}

/**
 * The only way to link between views (lint enforces it): a `next/link` that also feeds the
 * header's navigation indicator (SPEC-0006).
 */
export function NavLink({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <PendingReporter />
    </Link>
  );
}
