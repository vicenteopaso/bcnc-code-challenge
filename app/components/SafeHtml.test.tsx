import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SafeHtml } from "./SafeHtml";

// REQ-0005-06
describe("SafeHtml", () => {
  it("renders formatting and safe links", () => {
    render(
      <SafeHtml html='<p>Hello <strong>world</strong> <a href="https://example.com">site</a></p>' />,
    );

    expect(screen.getByText("world").tagName).toBe("STRONG");
    expect(screen.getByRole("link", { name: "site" })).toHaveAttribute(
      "href",
      "https://example.com",
    );
  });

  it("never renders scripts, handlers or javascript links", () => {
    const { container } = render(
      <SafeHtml html='<p>Safe</p><script>window.__pwned = true</script><img src=x onerror="window.__pwned = true"><a href="javascript:window.__pwned = true">bad</a>' />,
    );

    expect(screen.getByText("Safe")).toBeInTheDocument();
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("bad")).not.toHaveAttribute("href");
    expect((window as unknown as { __pwned?: boolean }).__pwned).toBeUndefined();
  });

  it("applies the class name to its wrapper", () => {
    const { container } = render(<SafeHtml html="<p>x</p>" className="description" />);

    expect(container.firstElementChild).toHaveClass("description");
  });
});
