import { describe, expect, it, vi } from "vitest";
import { beginNavigation, getServerSnapshot, getSnapshot, subscribe } from "./navigation-status";

// REQ-0006-01
describe("navigation status", () => {
  it("is idle until a navigation begins and idle again when it ends", () => {
    expect(getSnapshot()).toBe(false);

    const end = beginNavigation();
    expect(getSnapshot()).toBe(true);

    end();
    expect(getSnapshot()).toBe(false);
  });

  it("stays pending until every overlapping navigation has ended", () => {
    const first = beginNavigation();
    const second = beginNavigation();

    first();
    expect(getSnapshot()).toBe(true);

    second();
    expect(getSnapshot()).toBe(false);
  });

  it("counts an end function once, however often it is called", () => {
    const first = beginNavigation();
    const second = beginNavigation();

    first();
    first();

    expect(getSnapshot()).toBe(true);
    second();
  });

  it("notifies subscribers on every change until they unsubscribe", () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);

    const end = beginNavigation();
    end();
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    beginNavigation()();
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("always reports idle on the server", () => {
    const end = beginNavigation();

    expect(getServerSnapshot()).toBe(false);

    end();
  });
});
