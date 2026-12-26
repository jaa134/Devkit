import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the dashboard meets automated WCAG A and AA checks", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations.map((v) => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary])).toEqual([]);
});

test("split picker and active split expose readable labels", async ({ page }) => {
  await page.goto("/#picker");
  await page.getByRole("button", { name: "Split view", exact: true }).click();

  for (const selector of [".split-controls", ".split-nav"]) {
    if (selector === ".split-nav")
      await page.getByRole("listbox").getByRole("option", { name: "Gradient Generator" }).click();
    await expect(page.locator(selector)).toBeVisible();

    const results = await new AxeBuilder({ page })
      .include(selector)
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(results.violations.map((v) => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary])).toEqual([]);
  }
});
