/**
 * Count of link navigations currently pending (SPEC-0006). A tiny external store so the UI's
 * `NavLink` can report into it and a hook can read it, without either importing the other.
 *
 * The count is only changed from client effects; the server snapshot is a constant `false`, so
 * nothing is shared across requests.
 */
let pending = 0;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

/** Registers one pending navigation. Returns an idempotent function that ends it. */
export function beginNavigation(): () => void {
  pending += 1;
  notify();
  let ended = false;
  return () => {
    if (ended) return;
    ended = true;
    pending -= 1;
    notify();
  };
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** True while at least one navigation is pending. */
export function getSnapshot(): boolean {
  return pending > 0;
}

export function getServerSnapshot(): boolean {
  return false;
}
