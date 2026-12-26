import { expect, test } from "@playwright/test";

for (const [name, width, height] of [
  ["desktop", 1366, 820],
  ["mobile", 390, 844],
] as const) {
  test(name + " library", async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator(".app")).toHaveAttribute("data-ready", "true");

    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode()));
    });

    // Chromium rasterizes the same bundled fonts differently on macOS and Linux.
    await expect(page).toHaveScreenshot([process.platform, name + ".png"], {
      animations: "disabled",
      maxDiffPixelRatio: 0.015,
    });
  });
}
