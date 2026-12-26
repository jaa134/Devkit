import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";

async function go(page: Page, id: string) {
  await page.goto("/#" + id);
  await expect(page.locator(".app")).toHaveAttribute("data-ready", "true");
  if (id !== "all") await expect(page.locator("main .bench")).toBeVisible();
}

test("pretty printing, tree expansion, split view, and saved snippets", async ({ page }) => {
  await go(page, "pretty");
  const editor = page.locator(".bench textarea").first();
  await editor.fill('{"name":"Palette","colors":{"primary":"#999"}}');
  await expect(page.locator(".formatted pre")).toContainText("Palette");
  await expect(page.locator(".formatted .hljs-attr").first()).toBeVisible();
  await page.getByLabel("Tree view").check();
  await page.getByRole("button", { name: "Expand all" }).click();
  await expect(page.locator(".tree")).toContainText("primary");
  await page.getByLabel("Search JSON").fill("primary");
  await expect(page.locator(".tree")).not.toContainText("Palette");
  await page.getByRole("button", { name: "Split view", exact: true }).click();
  await page.getByRole("listbox").getByRole("option", { name: "Design Token Generator" }).click();
  await expect(page.locator("main .bench")).toHaveCount(2);
  await page.getByRole("button", { name: "Save snippet" }).click();
  await page.getByLabel("Snippet name").fill("Theme");
  await page.getByText("Save to this browser").click();
  await expect(page.locator("dialog[open] strong", { hasText: "Theme" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Close split view" }).click();
  await expect(editor).toHaveValue(/Palette/);
  await page.reload();
  await page.getByRole("button", { name: "Saved workspace" }).click();
  await expect(page.locator("dialog[open] strong", { hasText: "Theme" })).toBeVisible();
});

test("image transfers preserve crop dimensions and batch archives contain both images", async ({ page }) => {
  await go(page, "crop");
  await page.locator(".bench input[type=file]").setInputFiles("public/social-preview.png");
  await page.getByLabel("Next image tool").selectOption("resize");
  await page.getByRole("button", { name: "Send to" }).click();
  await expect(page.getByRole("heading", { name: "Image Resizer", exact: true })).toBeVisible();
  await expect(page.getByLabel("Width (px)", { exact: true })).toHaveValue("1024");
  await expect(page.getByLabel("Height (px)", { exact: true })).toHaveValue("512");
  await go(page, "batch");

  await page
    .locator(".bench input[type=file][multiple]")
    .setInputFiles(["public/social-preview.png", "public/favicon-48x48.png"]);

  await page.getByRole("button", { name: "Generate ZIP" }).click();
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download ZIP/ }).click();
  const zip = unzipSync(await readFile(await (await event).path()));
  expect(Object.keys(zip)).toHaveLength(2);
  for (const jpeg of Object.values(zip)) expect(jpeg[0]).toBe(255);
});

test("responsive markup references all generated sizes", async ({ page }) => {
  await go(page, "responsive");
  await page.locator(".bench input[type=file]").setInputFiles("public/social-preview.png");
  await page.getByText("Generate ZIP").click();
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download ZIP/ }).click();
  const zip = unzipSync(await readFile(await (await event).path()));
  const html = strFromU8(zip["picture.html"]!);
  for (const w of [320, 640, 960, 1280]) expect(html).toContain("social-preview-" + w + ".jpg " + w + "w");
  expect(Object.keys(zip)).toHaveLength(5);
});

test("automatic file routing, live SVG optimization, responsive previews and reference search", async ({ page }) => {
  await go(page, "all");

  await page.evaluate(() => {
    const data = new DataTransfer();
    data.items.add(new File(['{"label":"Dropped"}'], "input.json", { type: "application/json" }));
    document.body.dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer: data, cancelable: true }));
  });

  await page.getByRole("dialog").getByText("JSON to TypeScript").click();
  await expect(page.locator(".bench pre")).toContainText("label: string");
  await go(page, "optimize");
  await expect(page.locator(".output textarea")).toHaveValue(/<svg/);
  await expect(page.locator(".output textarea")).not.toHaveValue(/Rectangle/);
  await go(page, "viewport");
  await page.getByRole("button", { name: "768 × 1024" }).click();
  await expect(page.locator(".bench iframe")).toHaveAttribute("width", "768");
  await go(page, "support");
  await page.locator("input[type=search]").fill("css.properties.grid-template-areas");
  await expect(page.locator(".bench tbody")).toContainText("grid-template-areas");
});

test("local font conversion decodes and re-encodes WOFF2", async ({ page }) => {
  await go(page, "font");
  const upload = page.locator(".bench input[type=file]");
  await upload.setInputFiles("node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2");
  await page.getByText("Convert font").click();
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download .*ttf/ }).click();
  const data = await readFile(await (await event).path());
  expect(data.readUInt32BE(0)).toBe(65536);
  await upload.setInputFiles({ name: "test.ttf", mimeType: "font/ttf", buffer: data });
  await page.getByText("Convert font").click();
  const second = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download .*woff2/ }).click();
  expect((await readFile(await (await second).path())).subarray(0, 4).toString()).toBe("wOF2");
});

test("offline mode stores the application and reopens a lazy-loaded tool", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "This test uses Chromium's offline network simulation.");
  await go(page, "all");
  await page.getByRole("button", { name: "Saved workspace" }).click();
  await page.getByText("Enable offline access").click();
  await expect(page.getByText("Remove offline copy")).toBeVisible({ timeout: 12000 });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);

  try {
    await page.reload();
    await expect(page.locator(".app")).toHaveAttribute("data-ready", "true");
    await page.locator(".open-tool").getByText("Universal Pretty Printer").click();
    await expect(page.locator(".formatted pre")).toContainText("Devkit");
  } finally {
    await context.setOffline(false);
  }
});

test("compact library and color values fit without scrolling on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await go(page, "all");
  await page.evaluate(() => document.fonts.ready);

  const inView = await page
    .locator(".tool-card")
    .evaluateAll((cards) => cards.filter((card) => card.getBoundingClientRect().bottom <= window.innerHeight).length);

  expect(inView).toBeGreaterThanOrEqual(24);
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.locator(".list .tool-card").first()).toBeVisible();
  await page.locator(".open-tool").getByText("Color Picker", { exact: true }).click();
  const values = page.locator(".inline-value");
  await expect(values).toHaveCount(4);
  await expect(values.last()).toBeInViewport();
  await page.getByRole("button", { name: "Split view", exact: true }).click();
  await page.getByRole("listbox").getByRole("option", { name: "Timestamp Converter" }).click();
  await expect(page.locator(".bench").last().locator(".inline-value")).toHaveCount(3);
  await page.getByRole("button", { name: "Change tool in second panel", exact: true }).click();
  await page.getByRole("listbox").getByRole("option", { name: "Gradient Generator" }).click();
  await expect(page.locator(".bench").last().locator("pre")).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1366);
});

test("fuzzy search finds tools and custom shortcuts persist across a reload", async ({ page }) => {
  await go(page, "all");
  const search = page.getByRole("textbox", { name: "Search tools and resources" });
  await search.fill("prttyprntr");
  await search.press("Enter");
  await expect(page.locator(".tool-heading h1")).toHaveText("Universal Pretty Printer");
  await page.keyboard.press("?");
  await page.getByLabel("Alt + Shift +").selectOption("P");
  await page.getByRole("combobox", { name: "Open tool", exact: true }).selectOption("picker");
  await page.getByRole("button", { name: "Assign shortcut" }).click();
  await expect(page.getByText("Alt + Shift + P · Color Picker")).toBeVisible();
  await page.reload();
  await expect(page.locator(".app")).toHaveAttribute("data-ready", "true");
  await page.keyboard.press("Alt+Shift+KeyP");
  await expect(page.locator(".tool-heading h1")).toHaveText("Color Picker");
});
