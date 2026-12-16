import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Podcast } from "@/lib/podcasts/schemas";
import { CatalogProvider, useCatalog } from "./CatalogProvider";

const podcast: Podcast = { id: "1", title: "Song Exploder", author: "A", image: "i", summary: "s" };

beforeEach(() => {
  window.localStorage.clear();
});

// REQ-0002-06
describe("CatalogProvider", () => {
  it("exposes the server-provided list through context", async () => {
    function Consumer() {
      const { podcasts, status } = useCatalog();
      return (
        <p>
          {status}: {podcasts?.map((p) => p.title).join(",")}
        </p>
      );
    }

    render(
      <CatalogProvider initialPodcasts={[podcast]}>
        <Consumer />
      </CatalogProvider>,
    );

    await waitFor(() => expect(screen.getByText("ready: Song Exploder")).toBeInTheDocument());
  });

  it("throws when useCatalog is used outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => renderHook(() => useCatalog())).toThrow(
      "useCatalog must be used within a CatalogProvider",
    );
  });
});
