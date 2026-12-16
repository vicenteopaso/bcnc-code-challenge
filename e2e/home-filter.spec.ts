import { expect, test } from "@playwright/test";

// SPEC-0003
test.describe("home filter", () => {
  test("filters on every keystroke and updates the counter (AC-0003-01, -02)", async ({ page }) => {
    await page.goto("/");
    const counter = page.getByRole("main").getByRole("status");
    const filter = page.getByRole("searchbox", { name: "Filter podcasts" });

    await expect(counter).toHaveText("3 podcasts");

    await filter.pressSequentially("ben");

    await expect(counter).toHaveText("1 podcast");
    await expect(page.getByRole("link", { name: "Beta Beats" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Alpha Radio" })).toHaveCount(0);

    await filter.fill("");
    await expect(counter).toHaveText("3 podcasts");
  });

  test("announces an empty result (AC-0003-03)", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("searchbox", { name: "Filter podcasts" }).fill("zzz");

    await expect(page.getByText("No podcasts match your filter.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Alpha Radio" })).toHaveCount(0);
  });

  test("opens a podcast from its card without reloading (AC-0003-04)", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      (window as unknown as { __marker: string }).__marker = "kept";
    });

    await page.getByRole("link", { name: "Gamma Waves" }).click();

    await expect(page).toHaveURL(/\/podcast\/\d+$/);
    expect(await page.evaluate(() => (window as unknown as { __marker?: string }).__marker)).toBe(
      "kept",
    );
  });

  test("lays out one column on a narrow screen and several on a wide one (AC-0003-05)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    const cards = page.getByRole("listitem");

    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    expect(first?.x).toBe(second?.x);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    await page.setViewportSize({ width: 1280, height: 800 });
    const wideFirst = await cards.nth(0).boundingBox();
    const wideSecond = await cards.nth(1).boundingBox();
    expect(wideSecond?.y).toBe(wideFirst?.y);
  });
});
