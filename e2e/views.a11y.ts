import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// REQ-0001-07: WCAG 2.1 AA, light theme, desktop width (sdd.yaml accessibility.checks).
const views = [
  ["home", "/"],
  ["podcast", "/podcast/111"],
  ["episode", "/podcast/111/episode/5001"],
] as const;

for (const [name, path] of views) {
  test(`${name} view has no axe violations`, async ({ page }) => {
    await page.goto(path);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });
}
