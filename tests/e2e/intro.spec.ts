import { expect, test, type Page } from "@playwright/test";

async function holdIntro(page: Page) {
  await page.goto("/#all", { waitUntil: "domcontentloaded" });
  // Keep the intro on screen while checking interactions or resizing the viewport.
  await page.addStyleTag({ content: ".intro, .intro * { animation: none !important }" });
  const intro = page.locator(".intro");
  await expect(intro).toBeVisible();
  return intro;
}

test("the library intro plays on first load and replays on refresh", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" });
  const intro = page.locator(".intro");
  await expect(intro).toBeVisible();
  await expect(intro).toBeHidden();
  await expect(page.locator(".app")).toHaveAttribute("data-ready", "true");
  await page.reload({ waitUntil: "commit" });
  await expect(intro).toBeVisible();
  await expect(intro).toBeHidden();
});

test("the logo stays in view in narrow, short and wide windows", async ({ page }) => {
  const intro = await holdIntro(page);
  await page.evaluate(() => document.fonts.ready);

  for (const [width, height] of [
    [160, 284],
    [320, 568],
    [844, 390],
    [768, 1024],
    [1280, 90],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height });
    await expect(intro.locator(".intro-brand"), width + " × " + height).toBeInViewport({ ratio: 1 });
  }
});

test("a shortcut dismisses the intro and still focuses search", async ({ page }) => {
  const intro = await holdIntro(page);
  await page.keyboard.press("/");
  await expect(intro).toBeHidden();
  await expect(page.getByLabel("Search tools and resources")).toBeFocused();
});

test("clicking the intro does not open a tool underneath", async ({ page }) => {
  const intro = await holdIntro(page);
  await intro.click();
  await expect(intro).toBeHidden();
  await expect(page).toHaveURL("/#all");
  await expect(page.locator(".open-tool").first()).toBeVisible();
});

test("direct links and returning from a tool bypass the intro", async ({ page }) => {
  await page.goto("/#json");
  expect(await page.locator(".intro").isVisible()).toBe(false);
  await expect(page.locator("h1")).toHaveText("JSON Formatter");
  await page.locator(".back").click();
  await expect(page.locator(".open-tool").first()).toBeVisible();
  expect(await page.locator(".intro").isVisible()).toBe(false);
});

test("reduced motion bypasses the intro", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.locator(".intro").isVisible()).toBe(false);
});
