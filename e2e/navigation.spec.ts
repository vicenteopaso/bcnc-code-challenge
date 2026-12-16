import { expect, test } from "@playwright/test";

// REQ-0002-09 / AC-0002-05
test("navigating between the three views never reloads the document", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    (window as unknown as { __marker: string }).__marker = "kept";
  });

  await page.getByRole("link", { name: "Alpha Radio" }).click();
  await expect(page).toHaveURL(/\/podcast\/111$/);
  await expect(page.getByRole("heading", { level: 2, name: "Episodes: 66" })).toBeVisible();

  await page.getByRole("link", { name: "Episode One" }).click();
  await expect(page).toHaveURL(/\/podcast\/111\/episode\/5001$/);
  await expect(page.getByRole("heading", { level: 1, name: "Episode One" })).toBeVisible();

  await page.getByRole("link", { name: "Podcaster" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Top 100 podcasts" })).toBeVisible();

  const marker = await page.evaluate(() => (window as unknown as { __marker?: string }).__marker);
  expect(marker).toBe("kept");
});

// REQ-0002-08
test.describe("server rendering", () => {
  test("serves real data in the HTML of each view", async ({ request }) => {
    const home = await (await request.get("/")).text();
    expect(home).toContain("Alpha Radio");

    const podcast = await (await request.get("/podcast/111")).text();
    expect(podcast).toContain("Episodes: ");
    expect(podcast).toContain("Episode One");

    const episode = await (await request.get("/podcast/111/episode/5001")).text();
    expect(episode).toContain("Episode One");
  });

  test("returns 404 for an invalid podcast or episode id", async ({ request }) => {
    expect((await request.get("/podcast/abc")).status()).toBe(404);
    expect((await request.get("/podcast/111/episode/xyz")).status()).toBe(404);
  });
});
