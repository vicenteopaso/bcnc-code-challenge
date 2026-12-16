/** Freshness rule for the one-day client cache (REQ-0002-04, ADR-0010). */

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;
export const ONE_DAY_SECONDS = ONE_DAY_MS / 1000;

/** True while the entry is at most `ttlMs` old. A timestamp in the future counts as stale. */
export function isFresh(fetchedAt: number, now: number, ttlMs: number = ONE_DAY_MS): boolean {
  const age = now - fetchedAt;
  return age >= 0 && age <= ttlMs;
}
