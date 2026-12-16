/** Minimum gap between two reveals, so tiles that become ready together cascade (SPEC-0008). */
export const REVEAL_STAGGER_MS = 20;
/** A reveal is never delayed longer than this by the queue. */
export const REVEAL_MAX_DELAY_MS = 400;

/**
 * The time before which no further reveal is scheduled. Only touched from client effects, never
 * on the server, so nothing is shared across requests.
 */
let nextSlot = 0;

/** Runs `callback` after the shared stagger. Returns a function that cancels it. */
export function scheduleReveal(callback: () => void): () => void {
  const now = Date.now();
  const at = Math.min(Math.max(now, nextSlot), now + REVEAL_MAX_DELAY_MS);
  nextSlot = at + REVEAL_STAGGER_MS;
  // The first reveal runs at once: nothing but the stagger may hold a tile back.
  if (at === now) {
    callback();
    return () => {};
  }
  const timer = setTimeout(callback, at - now);
  return () => clearTimeout(timer);
}
