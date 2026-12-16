import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { REVEAL_MAX_DELAY_MS, REVEAL_STAGGER_MS, scheduleReveal } from "./reveal-queue";

// The queue's slot is module state, so each test starts later than any slot an earlier one left.
let clock = Date.now();

beforeEach(() => {
  vi.useFakeTimers();
  clock += 10_000;
  vi.setSystemTime(clock);
});

afterEach(() => {
  vi.useRealTimers();
});

// REQ-0008-09
describe("scheduleReveal", () => {
  it("runs the first reveal immediately", () => {
    const callback = vi.fn();

    scheduleReveal(callback);

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("spaces reveals requested together by the stagger", () => {
    const calls: number[] = [];
    const start = Date.now();
    for (let index = 0; index < 3; index += 1) {
      scheduleReveal(() => calls.push(Date.now() - start));
    }

    vi.advanceTimersByTime(REVEAL_STAGGER_MS * 3);

    expect(calls).toEqual([0, REVEAL_STAGGER_MS, REVEAL_STAGGER_MS * 2]);
  });

  it("never delays a reveal beyond the maximum", () => {
    const start = Date.now();
    const last = vi.fn(() => Date.now() - start);
    for (let index = 0; index < 100; index += 1) scheduleReveal(() => {});
    scheduleReveal(last);

    vi.advanceTimersByTime(REVEAL_MAX_DELAY_MS);

    expect(last).toHaveBeenCalledTimes(1);
    expect(last.mock.results[0]?.value).toBeLessThanOrEqual(REVEAL_MAX_DELAY_MS);
  });

  it("does not run a cancelled reveal", () => {
    const callback = vi.fn();
    // The first reveal runs at once; the second has to wait for the stagger, so it can be cancelled.
    scheduleReveal(() => {});

    const cancel = scheduleReveal(callback);
    cancel();
    vi.advanceTimersByTime(REVEAL_STAGGER_MS);

    expect(callback).not.toHaveBeenCalled();
  });
});
