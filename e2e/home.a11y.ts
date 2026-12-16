import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// REQ-0001-07: WCAG 2.1 AA, light theme, desktop width (sdd.yaml accessibility.checks).
test("home view has no axe violations", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});
