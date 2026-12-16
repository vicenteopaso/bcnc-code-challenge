import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Breadcrumbs } from "./Breadcrumbs";

// REQ-0004-11
describe("Breadcrumbs", () => {
  it("links the earlier steps and marks the last one as the current page", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Podcasts", href: "/" },
          { label: "Alpha Radio", href: "/podcast/1" },
          { label: "Episode One" },
        ]}
      />,
    );

    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByRole("link", { name: "Podcasts" })).toHaveAttribute("href", "/");
    expect(within(nav).getByRole("link", { name: "Alpha Radio" })).toHaveAttribute(
      "href",
      "/podcast/1",
    );
    expect(within(nav).getAllByRole("link")).toHaveLength(2);
    expect(within(nav).getByText("Episode One")).toHaveAttribute("aria-current", "page");
  });
});
