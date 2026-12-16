/** Freshness rule for the one-day client cache (REQ-0002-04, ADR-0010). */

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;
export const ONE_DAY_SECONDS = ONE_DAY_MS / 1000;

/** True while the entry is at most `ttlMs` old. A timestamp in the future counts as stale. */
export function isFresh(fetchedAt: number, now: number, ttlMs: number = ONE_DAY_MS): boolean {
  const age = now - fetchedAt;
  return age >= 0 && age <= ttlMs;
}

/** Every key this app writes to browser storage starts with this prefix. */
export const CACHE_KEY_PREFIX = "podcaster:";

/**
 * Current cache keys. The version suffix changes when the stored shape or its normalization
 * changes, so entries written by an older build are ignored (SPEC-0008) and then removed
 * (REQ-0009-05).
 */
export const TOP_PODCASTS_CACHE_KEY = `${CACHE_KEY_PREFIX}top-podcasts:v2`;
export function podcastCacheKey(podcastId: string): string {
  return `${CACHE_KEY_PREFIX}podcast:${podcastId}:v3`;
}

const CURRENT_PODCAST_KEY = /^podcaster:podcast:[^:]+:v3$/;

/** True for a key of the current version; false for older versions and unknown app keys. */
export function isCurrentCacheKey(key: string): boolean {
  return key === TOP_PODCASTS_CACHE_KEY || CURRENT_PODCAST_KEY.test(key);
}
