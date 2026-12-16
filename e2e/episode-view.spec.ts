import { expect, test } from "@playwright/test";

// SPEC-0005
test.describe("episode view", () => {
  test("shows the title, meta line, native player, sidebar and breadcrumb", async ({ page }) => {
    await page.goto("/podcast/111/episode/5001");

    await expect(page.getByRole("heading", { level: 1, name: "Episode One" })).toBeVisible();
    await expect(page.getByText("1/3/2016 · 14:00")).toBeVisible();
    await expect(page.getByText("world")).toBeVisible();
    await expect(page.locator("audio")).toHaveAttribute("src", /\/audio\/5001\.wav$/);
    await expect(page.locator("audio")).toHaveAttribute("controls", "");
    await expect(page.getByRole("complementary")).toContainText("Alpha Radio");
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("link")).toHaveText(["Podcasts", "Alpha Radio"]);
    await expect(crumbs.getByText("Episode One")).toHaveAttribute("aria-current", "page");
  });

  // AC-0005-03: the player loads metadata (duration) without the whole file.
  test("loads the audio metadata for a quick start", async ({ page }) => {
    await page.goto("/podcast/111/episode/5001");

    await expect
      .poll(() => page.locator("audio").evaluate((node) => (node as HTMLAudioElement).duration))
      .toBeGreaterThan(0);
  });

  // AC-0005-03
  test("never runs scripts or keeps unsafe links from a hostile description", async ({ page }) => {
    await page.goto("/podcast/111/episode/5003");

    await expect(page.getByText("Safe text")).toBeVisible();
    await expect(page.locator("article script")).toHaveCount(0);
    await expect(page.locator("article img")).toHaveCount(0);
    await expect(page.getByText("bad link")).not.toHaveAttribute("href", /.*/);
    const good = page.getByRole("link", { name: "good link" });
    await expect(good).toHaveAttribute("href", "https://example.com/x");
    await expect(good).toHaveAttribute("rel", "noopener noreferrer");
    await expect(good).toHaveAttribute("target", "_blank");
    expect(
      await page.evaluate(() => (window as unknown as { __pwned?: boolean }).__pwned),
    ).toBeUndefined();
  });

  // AC-0005-06
  test("says so when the episode is not among the loaded episodes", async ({ page }) => {
    await page.goto("/podcast/111/episode/9999");

    await expect(page.getByRole("heading", { level: 1, name: "Episode not found." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to Alpha Radio" })).toBeVisible();
  });

  // AC-0005-05
  test("goes back through the sidebar and the breadcrumb without reloading", async ({ page }) => {
    await page.goto("/podcast/111/episode/5001");
    await page.evaluate(() => {
      (window as unknown as { __marker: string }).__marker = "kept";
    });
    const marker = () => page.evaluate(() => (window as unknown as { __marker?: string }).__marker);

    await page.getByRole("complementary").getByRole("link", { name: "Alpha Radio" }).click();
    await expect(page).toHaveURL(/\/podcast\/111$/);
    expect(await marker()).toBe("kept");

    await page.goBack();
    await page
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Podcasts" })
      .click();
    await expect(page).toHaveURL(/\/$/);
    expect(await marker()).toBe("kept");
  });

  // AC-0005-05
  test("stacks on a narrow screen and sits side by side on a wide one", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/podcast/111/episode/5001");
    const sidebar = page.getByRole("complementary");
    const article = page.getByRole("article");

    const narrowSidebar = await sidebar.boundingBox();
    const narrowArticle = await article.boundingBox();
    expect(narrowArticle?.y).toBeGreaterThan(
      (narrowSidebar?.y ?? 0) + (narrowSidebar?.height ?? 0),
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    await page.setViewportSize({ width: 1280, height: 800 });
    const wideSidebar = await sidebar.boundingBox();
    const wideArticle = await article.boundingBox();
    expect(wideArticle?.x).toBeGreaterThan((wideSidebar?.x ?? 0) + (wideSidebar?.width ?? 0));
  });
});
