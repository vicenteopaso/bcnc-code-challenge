import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Header } from "./Header";

describe("Header", () => {
  it("renders the app title as a link to the home view", () => {
    render(<Header />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Podcaster" })).toHaveAttribute("href", "/");
  });

  // REQ-0006-07
  it("renders the indicator slot inside the banner", () => {
    render(<Header indicator={<div data-testid="slot" />} />);

    expect(screen.getByRole("banner")).toContainElement(screen.getByTestId("slot"));
  });
});
