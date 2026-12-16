import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { beginNavigation } from "@/lib/navigation-status";
import { useNavigationPending } from "./use-navigation-pending";

// REQ-0006-03
describe("useNavigationPending", () => {
  it("follows the pending navigations", () => {
    const { result } = renderHook(() => useNavigationPending());
    expect(result.current).toBe(false);

    let end = () => {};
    act(() => {
      end = beginNavigation();
    });
    expect(result.current).toBe(true);

    act(() => end());
    expect(result.current).toBe(false);
  });
});
