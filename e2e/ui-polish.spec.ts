import { expect, test } from "@playwright/test";

// SPEC-0008
test.describe("sticky header and navigation bar", () => {
  test("keeps the header at the top while scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 320 });
    await page.goto("/podcast/111");

    await page.evaluate(() => window.scrollTo(0, 400));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    const header = await page.getByRole("banner").boundingBox();
    expect(header?.y).toBe(0);
  });

  // AC-0008-01: hold a navigation while scrolled; the bar must be on screen.
  test("shows the bar inside the viewport while a navigation is pending after scrolling", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 320 });
    await page.goto("/podcast/111");
    await page.evaluate(() => window.scrollTo(0, 400));

    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/podcast/111/episode/**", async (route) => {
      const headers = route.request().headers();
      if (headers["rsc"] && !headers["next-router-prefetch"]) await held;
      await route.continue();
    });

    await page.getByRole("link", { name: "Episode One" }).click();

    const bar = page.locator("header [data-active]");
    await expect(bar).toHaveAttribute("data-active", "true");
    const box = await bar.boundingBox();
    expect(box?.y).toBeGreaterThanOrEqual(0);
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(320);
    expect(box?.height).toBeGreaterThanOrEqual(3);

    release();
    await expect(page.getByRole("heading", { level: 1, name: "Episode One" })).toBeVisible();
  });

  // AC-0008-02: the sidebar sticks below the header, never under it.
  test("offsets the sticky sidebar by the header height", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/podcast/111");

    const header = await page.getByRole("banner").boundingBox();
    // The sticky wrapper is the sidebar's parent in the page layout.
    const wrapper = await page.getByRole("complementary").evaluate((node) => {
      const style = getComputedStyle(node.parentElement ?? node);
      return { position: style.position, top: parseFloat(style.top) };
    });

    expect(wrapper.position).toBe("sticky");
    expect(wrapper.top).toBeGreaterThanOrEqual(header?.height ?? Infinity);
  });
});

test.describe("navigation bar track", () => {
  // The divider is always present: the bar never appears from nothing.
  test("keeps the bar's track in place while idle", async ({ page }) => {
    await page.goto("/podcast/111");

    const bar = page.locator("header [data-active]");
    await expect(bar).toHaveAttribute("data-active", "false");
    const box = await bar.boundingBox();
    expect(box?.height).toBe(3);
    const track = await bar.evaluate((node) => {
      const style = getComputedStyle(node, "::before");
      return { content: style.content, background: style.backgroundColor };
    });
    expect(track.content).not.toBe("none");
    expect(track.background).not.toBe("rgba(0, 0, 0, 0)");
  });
});

test.describe("description wrapping", () => {
  // AC-0008-03: words joined by non-breaking spaces still wrap inside the sidebar.
  test("does not overflow the sidebar with a non-breaking-space description", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/podcast/111");

    const overflow = await page.getByRole("complementary").evaluate((node) => ({
      scroll: node.scrollWidth,
      client: node.clientWidth,
    }));
    expect(overflow.scroll).toBeLessThanOrEqual(overflow.client);
    await expect(page.getByRole("complementary")).toContainText("A long description whose words");
  });
});

test.describe("entrance animations", () => {
  // AC-0008-05: a tile stays hidden while its artwork is held back, then is revealed.
  test("reveals a tile only once its artwork has loaded", async ({ page }) => {
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/_next/image**", async (route) => {
      await held;
      await route.continue();
    });

    // Held images block the load event, so only wait for the response.
    await page.goto("/", { waitUntil: "commit" });
    const card = page.getByRole("article").first();

    await page.waitForTimeout(500);
    await expect(card).toHaveAttribute("data-revealed", "false");
    await expect(card).toHaveCSS("opacity", "0");
    // AC-0008-07: the bar is on while no tile is shown yet.
    await expect(page.locator("header [data-active]")).toHaveAttribute("data-active", "true");

    release();
    await expect(card).toHaveAttribute("data-revealed", "true");
    await expect(card).toHaveCSS("opacity", "1");
    await expect(page.locator("header [data-active]")).toHaveAttribute("data-active", "false");
  });

  // AC-0008-08: without hydration the server-rendered page already shows the bar as active.
  test("shows the bar before the page has hydrated", async ({ page }) => {
    await page.route("**/_next/static/**/*.js", (route) => route.abort());

    await page.goto("/");

    const bar = page.locator("header [data-active]");
    await expect(bar).toHaveAttribute("data-active", "false");
    const style = await bar.evaluate((node) => {
      const track = getComputedStyle(node, "::before");
      const sweep = getComputedStyle(node, "::after");
      return { track: track.backgroundColor, sweep: sweep.opacity };
    });
    expect(style.track).toBe("rgb(239, 235, 255)");
    expect(style.sweep).toBe("1");
  });

  test("reveals a tile after the timeout if its artwork never arrives", async ({ page }) => {
    await page.route("**/_next/image**", () => new Promise(() => {}));

    // Held images block the load event, so only wait for the response.
    await page.goto("/", { waitUntil: "commit" });

    await expect(page.getByRole("article").first()).toHaveAttribute("data-revealed", "true", {
      timeout: 5000,
    });
  });

  // AC-0008-06
  test("staggers episode rows 15ms apart, capped after the first 30", async ({ page }) => {
    await page.goto("/podcast/111");

    const delays = await page
      .locator("tbody tr")
      .evaluateAll((rows) => rows.map((row) => getComputedStyle(row).animationDelay));

    expect(delays[0]).toBe("0s");
    expect(delays[1]).toBe("0.015s");
    expect(delays[2]).toBe("0.03s");
    if (delays.length > 30) expect(delays[delays.length - 1]).toBe("0.45s");
  });
});
