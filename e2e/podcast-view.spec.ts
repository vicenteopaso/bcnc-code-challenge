import { expect, test } from "@playwright/test";

// SPEC-0004
test.describe("podcast view", () => {
  test("shows the sidebar, the count and the episode table (AC-0004-01)", async ({ page }) => {
    await page.goto("/podcast/111");

    await expect(page.getByRole("heading", { level: 1, name: "Alpha Radio" })).toBeVisible();
    await expect(page.getByRole("complementary")).toContainText("Ana");
    await expect(page.getByRole("heading", { level: 2, name: "Episodes: 66" })).toBeVisible();
    await expect(page.getByRole("columnheader")).toHaveText(["Title", "Date", "Duration"]);
    const row = page.getByRole("row", { name: /Episode One/ });
    await expect(row).toContainText("1/3/2016");
    await expect(row).toContainText("14:00");
  });

  test("falls back to the lookup details outside the top 100 (AC-0004-03)", async ({ page }) => {
    await page.goto("/podcast/333");

    await expect(page.getByRole("heading", { level: 1, name: "Outsider Show" })).toBeVisible();
    await expect(page.getByRole("complementary")).toContainText("Olga");
  });

  test("opens an episode without reloading the document (AC-0004-05)", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      (window as unknown as { __marker: string }).__marker = "kept";
    });
    await page.getByRole("link", { name: "Alpha Radio" }).click();
    await page.getByRole("link", { name: "Episode One" }).click();

    await expect(page).toHaveURL(/\/podcast\/111\/episode\/5001$/);
    expect(await page.evaluate(() => (window as unknown as { __marker?: string }).__marker)).toBe(
      "kept",
    );
  });

  test("stacks on a narrow screen and sits side by side on a wide one (AC-0004-05)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/podcast/111");
    const sidebar = page.getByRole("complementary");
    const table = page.getByRole("table");

    const narrowSidebar = await sidebar.boundingBox();
    const narrowTable = await table.boundingBox();
    expect(narrowTable?.y).toBeGreaterThan((narrowSidebar?.y ?? 0) + (narrowSidebar?.height ?? 0));
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    await page.setViewportSize({ width: 1280, height: 800 });
    const wideSidebar = await sidebar.boundingBox();
    const wideTable = await table.boundingBox();
    expect(wideTable?.x).toBeGreaterThan((wideSidebar?.x ?? 0) + (wideSidebar?.width ?? 0));
  });

  // REQ-0004-11
  test("goes back to the list from the breadcrumb without reloading", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      (window as unknown as { __marker: string }).__marker = "kept";
    });
    await page.getByRole("link", { name: "Alpha Radio" }).click();

    await page
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Podcasts" })
      .click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "Top podcasts" })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __marker?: string }).__marker)).toBe(
      "kept",
    );
  });
});
