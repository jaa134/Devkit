import { expect, test, type Page } from "@playwright/test";
import { latest, tools } from "../../lib/catalog";

async function open(page: Page, id: string) {
  await page.goto("/#" + id);
  await expect(page.locator(".tool-heading h1")).toHaveText(tools.find((t) => t.id === id)!.title);
  await expect(page.locator(".bench").locator("button,textarea,input").first()).toBeAttached();
}

test("new tools have a dedicated page with a working return path", async ({ page }) => {
  await page.goto("/#new");
  await expect(page.locator(".tool-card")).toHaveCount(latest.size);
  await page.locator(".open-tool").getByText("JSON Patch Generator", { exact: true }).click();
  await expect(page.locator(".bench pre")).toContainText("/sizes/1");
  await page.getByLabel("Replace entire arrays").check();
  await expect(page.locator(".bench pre")).not.toContainText("/sizes/1");
  await page.getByRole("button", { name: "Swap", exact: true }).click();
  await expect(page.locator(".bench pre")).toContainText('"remove"');
  await page.getByLabel("Modified", { exact: true }).fill('{"id":9007199254740993}');
  await expect(page.locator(".error")).toContainText("safe range");
  await page.locator(".back").click();
  await expect(page.locator(".tool-card")).toHaveCount(latest.size);
});

test("round-trip JSON Lines and build a table from TSV", async ({ page }) => {
  await open(page, "jsonlines");
  const input = page.locator(".editor textarea");
  const output = page.locator(".output textarea");
  await input.fill("1\nbad");
  await expect(page.locator(".error")).toHaveText(/Line 2/);
  await input.fill("1\n2");
  await expect(output).toHaveValue("[\n  1,\n  2\n]");
  await page.getByText("Convert back", { exact: true }).click();
  await expect(output).toHaveValue("1\n2");
  await open(page, "tablemd");
  await input.fill("First\tLast\nA\tB");
  await page.getByLabel("Column alignment").selectOption("right");
  await expect(output).toHaveValue("| First | Last |\n| ---: | ---: |\n| A | B |");
});

test("mixed colors and contrast checks respond to input", async ({ page }) => {
  await open(page, "mixer");
  await page.getByRole("button", { name: "Swap colors" }).click();
  await expect(page.getByLabel("Start color hex")).toHaveValue("#54E6C0");
  await page.locator(".ramp button").last().click();
  await expect(page.locator(".inline-value pre")).toHaveText("#8C76FF");
  await open(page, "matrix");
  await page.getByRole("button", { name: /Text 1 on 5 / }).click();
  await expect(page.locator(".bench [role=status]")).toContainText("#11141C on #F5F7FC");
  await page.getByRole("button", { name: "Remove color 1" }).click();
  await expect(page.locator(".bench tbody tr")).toHaveCount(4);
});

test("ratio, transform and pattern exports follow preview controls", async ({ page }) => {
  await open(page, "ratio");
  await page.getByLabel("Target (px)").fill("640");
  await expect(page.locator(".inline-value pre")).toHaveText("640 × 360");
  await page.getByLabel("Original width").fill("0");
  await expect(page.locator(".error")).toBeVisible();
  await open(page, "transform");
  await page.getByText("Reset transform", { exact: true }).click();
  await expect(page.locator(".bench pre")).toContainText("rotate(0deg)");
  await open(page, "pattern");
  await page.getByRole("combobox", { name: "Pattern", exact: true }).selectOption("Dots");
  await expect(page.locator(".bench pre")).toContainText("radial-gradient");
  await expect(page.locator(".bench .stage")).toHaveCSS("background-image", /radial-gradient/);
});

test("localized number output generates the matching Intl code", async ({ page }) => {
  await open(page, "intl");
  await page.getByLabel("Locale", { exact: true }).fill("de-DE");
  await page.getByLabel("Currency", { exact: true }).fill("EUR");
  await expect(page.locator(".formatted-value b")).toContainText("12.345,68");
  await expect(page.locator(".bench pre")).toContainText('"currency": "EUR"');
  await page.getByLabel("Locale", { exact: true }).fill("_");
  await expect(page.locator(".error")).toContainText("locale");
});
