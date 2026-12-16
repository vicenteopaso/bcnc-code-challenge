import { expect, test } from "@playwright/test";

// SPEC-0006 / ADR-0012
test.describe("navigation indicator", () => {
  // AC-0006-03: hold back the server's answer to a link navigation so the pending state is visible.
  test("shows the bar while a navigation is pending and clears it afterwards", async ({ page }) => {
    await page.goto("/");
    const bar = page.locator("header [data-active]");
    const status = page.getByRole("status", { name: "Navigation" });
    await expect(bar).toHaveAttribute("data-active", "false");

    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/podcast/111**", async (route) => {
      const headers = route.request().headers();
      // Only the client-side navigation (RSC) request is held; prefetches pass straight through.
      if (headers["rsc"] && !headers["next-router-prefetch"]) await held;
      await route.continue();
    });

    await page.getByRole("link", { name: "Alpha Radio" }).click();

    await expect(bar).toHaveAttribute("data-active", "true");
    await expect(status).toHaveText("Loading page");

    release();

    await expect(page.getByRole("heading", { level: 1, name: "Alpha Radio" })).toBeVisible();
    await expect(bar).toHaveAttribute("data-active", "false");
    await expect(status).toHaveText("");
  });

  // REQ-0006-07
  test("keeps the header title linking home", async ({ page }) => {
    await page.goto("/podcast/111");

    await page.getByRole("banner").getByRole("link", { name: "Podcaster" }).click();

    await expect(page).toHaveURL("/");
  });
});
