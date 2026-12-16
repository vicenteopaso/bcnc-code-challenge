import { expect, test } from "@playwright/test";

// SPEC-0009
test.describe("challenge fidelity", () => {
  // AC-0009-01: the sidebar author links back to the podcast, without a reload.
  test("links the sidebar author to the podcast on the episode view", async ({ page }) => {
    await page.goto("/podcast/111/episode/5001");
    await page.evaluate(() => {
      (window as unknown as { __marker: string }).__marker = "kept";
    });

    const sidebar = page.getByRole("complementary");
    const link = sidebar.getByRole("link");
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute("href", "/podcast/111");
    await expect(link.locator("img")).toHaveCount(1);
    await expect(link).toContainText("Alpha Radio");
    await expect(link).toContainText("Ana");

    await sidebar.getByText("Ana", { exact: true }).click();
    await expect(page).toHaveURL(/\/podcast\/111$/);
    expect(await page.evaluate(() => (window as unknown as { __marker?: string }).__marker)).toBe(
      "kept",
    );
  });

  // AC-0009-02 and AC-0009-03: "Author:" on the cards and a count badge with only the number.
  test("shows the author prefix and the count badge on the home view", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("article").first()).toContainText("Author: Ana");
    const counter = page.getByRole("status").filter({ hasText: "podcasts" });
    await expect(counter).toHaveText("3 podcasts");
    // Only the number is visible; the noun is visually hidden (a 1px clipped box).
    const [badge, noun] = await counter.locator("span").all();
    await expect(badge!).toHaveText("3");
    expect((await noun!.boundingBox())?.width).toBeLessThanOrEqual(1);
  });

  // AC-0009-04: plain-text paragraphs survive, and nothing overflows its column.
  test("keeps the paragraphs of a plain-text description without overflow", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/podcast/111/episode/5002");

    const description = page.getByRole("article").locator("p", {
      hasText: "First paragraph of a plain-text description.",
    });
    await expect(description).toBeVisible();
    await expect(page.getByRole("article").locator("br")).toHaveCount(1);

    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 800 });
      const sizes = await page.evaluate(() => {
        const box = (selector: string) => {
          const node = document.querySelector(selector) as HTMLElement;
          return { scroll: node.scrollWidth, client: node.clientWidth };
        };
        return {
          article: box("article"),
          sidebar: box("aside"),
          page: { scroll: document.documentElement.scrollWidth, client: window.innerWidth },
        };
      });
      expect(sizes.article.scroll).toBeLessThanOrEqual(sizes.article.client);
      expect(sizes.sidebar.scroll).toBeLessThanOrEqual(sizes.sidebar.client);
      expect(sizes.page.scroll).toBeLessThanOrEqual(sizes.page.client);
    }
  });

  // AC-0009-05: entries of older cache-key versions are removed on load.
  test("removes cache entries left by older versions", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      window.localStorage.setItem("podcaster:top-podcasts:v1", "{}");
      window.localStorage.setItem("podcaster:podcast:111:v2", "{}");
    });

    await page.reload();

    await expect
      .poll(() =>
        page.evaluate(() =>
          Object.keys(window.localStorage).filter((key) => key.startsWith("podcaster:")),
        ),
      )
      .toEqual(["podcaster:top-podcasts:v2"]);
  });
});
