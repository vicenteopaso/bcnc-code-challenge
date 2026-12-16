import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSnapshot } from "@/lib/navigation-status";
import { NavLink } from "./NavLink";

const { useLinkStatus } = vi.hoisted(() => ({ useLinkStatus: vi.fn() }));
vi.mock("next/link", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/link")>()),
  useLinkStatus,
}));

beforeEach(() => {
  useLinkStatus.mockReturnValue({ pending: false });
});

// REQ-0006-02
describe("NavLink", () => {
  it("renders a normal link with its children", () => {
    render(<NavLink href="/podcast/1">Alpha</NavLink>);

    expect(screen.getByRole("link", { name: "Alpha" })).toHaveAttribute("href", "/podcast/1");
    expect(getSnapshot()).toBe(false);
  });

  it("counts as a pending navigation while the link is pending", () => {
    useLinkStatus.mockReturnValue({ pending: true });

    render(<NavLink href="/podcast/1">Alpha</NavLink>);

    expect(getSnapshot()).toBe(true);
  });

  it("stops counting when the status clears", () => {
    useLinkStatus.mockReturnValue({ pending: true });
    const { rerender } = render(<NavLink href="/podcast/1">Alpha</NavLink>);

    useLinkStatus.mockReturnValue({ pending: false });
    act(() => rerender(<NavLink href="/podcast/1">Alpha</NavLink>));

    expect(getSnapshot()).toBe(false);
  });

  it("stops counting when the link unmounts while pending", () => {
    useLinkStatus.mockReturnValue({ pending: true });
    const { unmount } = render(<NavLink href="/podcast/1">Alpha</NavLink>);

    unmount();

    expect(getSnapshot()).toBe(false);
  });
});
