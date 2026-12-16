import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NavigationIndicator } from "./NavigationIndicator";

// REQ-0006-04
describe("NavigationIndicator", () => {
  it("is idle and silent when nothing is pending", () => {
    const { container } = render(<NavigationIndicator active={false} />);

    expect(screen.getByRole("status", { name: "Navigation" }).textContent).toBe("");
    expect(container.querySelector("[data-active]")).toHaveAttribute("data-active", "false");
  });

  it("shows the bar and announces loading while active", () => {
    const { container } = render(<NavigationIndicator active />);

    expect(container.querySelector("[data-active]")).toHaveAttribute("data-active", "true");
    expect(screen.getByRole("status", { name: "Navigation" })).toHaveTextContent("Loading page");
  });

  it("hides the decorative bar from assistive technology", () => {
    const { container } = render(<NavigationIndicator active />);

    expect(container.querySelector("[data-active]")).toHaveAttribute("aria-hidden", "true");
  });
});
