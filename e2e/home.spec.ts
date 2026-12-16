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

    await expect(page.getByRole("heading", { level: 1, name: "Top podcasts" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Podcaster" })).toHaveAttribute("href", "/");
    expect(problems).toEqual([]);
  });

  // REQ-0003-06: artwork goes through the Next.js image optimizer and must actually load.
  test("loads the artwork through the image optimizer", async ({ page }) => {
    await page.goto("/");

    const images = page.locator("img");
    await expect(images).toHaveCount(3);
    await expect
      .poll(() =>
        images.evaluateAll((nodes) =>
          nodes.every((node) => {
            const image = node as HTMLImageElement;
            return (
              image.complete && image.naturalWidth > 0 && image.currentSrc.includes("/_next/image")
            );
          }),
        ),
      )
      .toBe(true);
  });
});
