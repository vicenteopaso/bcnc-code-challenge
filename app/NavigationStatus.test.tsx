import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { beginNavigation } from "@/lib/navigation-status";
import { NavigationStatus } from "./NavigationStatus";

// REQ-0006-03, -04
describe("NavigationStatus", () => {
  it("announces loading only while a navigation is pending", () => {
    render(<NavigationStatus />);
    const status = screen.getByRole("status", { name: "Navigation" });
    expect(status.textContent).toBe("");

    let end = () => {};
    act(() => {
      end = beginNavigation();
    });
    expect(status).toHaveTextContent("Loading page");

    act(() => end());
    expect(status.textContent).toBe("");
  });
});
