import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// REQ-0002-03
test("seeds the browser cache with the server-rendered list", async ({ page }) => {
  await page.goto("/");

  await expect
    .poll(() => page.evaluate(() => window.localStorage.getItem("podcaster:top-podcasts:v2")))
    .not.toBeNull();
  const entry = await page.evaluate(() => {
    const raw = window.localStorage.getItem("podcaster:top-podcasts:v2");
    return JSON.parse(raw ?? "null") as { fetchedAt: number; data: unknown[] };
  });
  expect(typeof entry.fetchedAt).toBe("number");
  expect(entry.data).toHaveLength(3);
});

// REQ-0002-05 / AC-0002-06: podcast 999 always fails on the server, so the browser loads it.
test("loads in the browser when the server fetch fails, then caches for one day", async ({
  page,
}) => {
  let appleRequests = 0;
  await page.route(/^https:\/\/itunes\.apple\.com\/lookup/, (route) => {
    appleRequests += 1;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: readFileSync("e2e/fixtures/lookup-999.json", "utf8"),
    });
  });
  const episodes = page.getByRole("heading", { level: 2, name: "Episodes: 5" });

  await page.goto("/podcast/999");
  await expect(episodes).toBeVisible();
  expect(appleRequests).toBe(1);

  // Within a day: served from the cache, no new request.
  await page.reload();
  await expect(episodes).toBeVisible();
  expect(appleRequests).toBe(1);

  // More than a day later: the entry is stale, so the browser requests again.
  await page.clock.setFixedTime(new Date(Date.now() + ONE_DAY_MS + 60_000));
  await page.reload();
  await expect(episodes).toBeVisible();
  expect(appleRequests).toBe(2);
});
