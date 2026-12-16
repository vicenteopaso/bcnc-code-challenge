import { expect, test } from "@playwright/test";

// REQ-0001-06 / AC-0001-04
test.describe("home view", () => {
  test("renders and keeps the console clean", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" || message.type() === "warning") {
        problems.push(`${message.type()}: ${message.text()}`);
      }
    });
    page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));

    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: "Top 100 podcasts" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Podcaster" })).toHaveAttribute("href", "/");
    expect(problems).toEqual([]);
  });
});
