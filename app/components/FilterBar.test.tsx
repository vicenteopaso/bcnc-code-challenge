import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FilterBar } from "./FilterBar";

// REQ-0003-02, REQ-0003-03
describe("FilterBar", () => {
  it("has a labelled search input showing the current value", () => {
    render(<FilterBar value="npr" count={3} onChange={() => {}} />);

    expect(screen.getByRole("searchbox", { name: "Filter podcasts" })).toHaveValue("npr");
  });

  it("reports every change", () => {
    const onChange = vi.fn();
    render(<FilterBar value="" count={100} onChange={onChange} />);

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "jazz" } });

    expect(onChange).toHaveBeenCalledWith("jazz");
  });

  it("shows the count with a plural or singular noun", () => {
    const { rerender } = render(<FilterBar value="" count={100} onChange={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("100 podcasts");

    // REQ-0009-03: a badge shows only the number; the noun is for assistive technology.
    expect(screen.getByText("100")).toBeVisible();

    rerender(<FilterBar value="" count={1} onChange={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("1 podcast");
  });
});
