import { expect, test, type Page } from "@playwright/test";
import { tools, resources, categoryKeys } from "../../lib/catalog";

async function start(page: Page, path = "all") {
  await page.goto("/#" + path);

  await expect(page.locator(".app")).toHaveAttribute("data-ready", "true");

  if (path !== "all") await expect(page.locator(".bench")).toBeVisible();
}

async function nav(page: Page, text: string) {
  const toggle = page.getByRole("button", { name: "Open menu" });
  if (await toggle.isVisible()) await toggle.click();
  await page.getByRole("navigation").getByRole("button", { name: text }).click();
}

test("the library does not prefetch tool scripts or styles", async ({ page }) => {
  await start(page);
  await expect(page.locator('link[rel="prefetch"]:is([as="script"], [as="style"])')).toHaveCount(0);
});

test("dark mode only, favorites, recent tools, keyboard search, and resource links", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await start(page);
  await expect(page.locator(".tool-card")).toHaveCount(tools.length);
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await page.getByRole("button", { name: "Add JSON Formatter to favorites" }).click();
  await nav(page, "Favorites");
  await expect(page.locator(".tool-card")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".tool-card")).toHaveCount(1);
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.locator(".cards.list")).toBeVisible();
  await page.keyboard.press("Control+k");
  const search = page.getByRole("textbox", { name: "Search tools and resources" });
  await expect(search).toBeFocused();
  await search.fill("eyedropper");
  await search.press("Enter");
  await expect(page.getByRole("heading", { name: "Color Picker" })).toBeVisible();
  await nav(page, "Recently used");
  await expect(page.locator(".open-tool")).toHaveCount(1);
  await page.getByRole("button", { name: "Resources" }).click();
  await expect(page.locator(".link-card")).toHaveCount(resources.length);
});

test("invalid display preferences fall back to supported settings and can be replaced", async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem("devkit-view") !== null) return;
    localStorage.setItem("devkit-view", JSON.stringify("unsupported"));
    localStorage.setItem("devkit-sort", "99");
    localStorage.setItem("devkit-editor-size", "-10");
    localStorage.setItem("devkit-editor-indent", "999");
  });

  await start(page);
  await expect(page.getByRole("button", { name: "Grid view" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".app")).toHaveCSS("--editor-font", "13px");
  await expect(page.locator(".app")).toHaveCSS("--editor-indent", "2");
  await page.getByRole("button", { name: "Sort by Popular" }).click();
  await page.getByRole("button", { name: "Name (Z–A)" }).click();
  await page.getByRole("button", { name: "List view" }).click();
  await page.reload();
  await expect(page.locator(".cards.list")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sort by Name (Z–A)" })).toBeVisible();
});

for (const group of categoryKeys) {
  test(group + " tools open from a card without errors or page overflow", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await start(page);

    for (const t of tools.filter((item) => item.group === group)) {
      await page.locator(".open-tool").getByText(t.title, { exact: true }).click();

      await expect(page.locator(".tool-heading h1")).toHaveText(t.title);
      await expect(page.locator(".bench").locator("button,input,textarea,select").first(), t.title).toBeAttached();
      await expect(page.locator(".bench .error"), t.title).toHaveCount(0);

      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
        t.title,
      ).toBeLessThanOrEqual(1);

      await page.locator(".back").click();
    }

    expect(errors).toEqual([]);
  });
}

test("case conversion and slug generation keep separate inputs in split view", async ({ page }) => {
  await start(page, "case");
  const primary = page.locator(".tool-pane").first();
  const other = page.locator(".tool-pane").nth(1);
  await primary.getByLabel("Output case").selectOption("snake_case");
  await primary.locator("textarea").first().fill("New Project");
  await page.locator(".split-trigger").click();
  await page.locator("#option-slug").click();
  await other.locator("textarea").first().fill("Release Notes");
  await expect(other.getByLabel("Output", { exact: true })).toHaveValue("release-notes");
  await expect(primary.getByLabel("Output", { exact: true })).toHaveValue("new_project");
  await expect(other.getByLabel("Output case")).toHaveCount(0);
});

test("JSON formatting, invalid input, minifying and editing after search", async ({ page }) => {
  await start(page, "json");
  const editor = page.locator(".editor textarea");
  const out = page.locator(".output textarea");
  await editor.fill("bad");
  await expect(page.getByRole("alert")).toBeVisible();
  await editor.fill(' { "x": 3 } ');
  await expect(out).toHaveValue('{\n  "x": 3\n}');
  await page.locator(".bench select").selectOption({ label: "Minify" });
  await expect(out).toHaveValue('{"x":3}');
  const search = page.locator(".searchbox input");
  await search.fill("resize");
  await search.press("Escape");
  await expect(editor).toHaveValue(' { "x": 3 } ');
});

test("image inputs export a resized PNG and support crop, compression and palette extraction", async ({ page }) => {
  await start(page, "resize");

  const open = async () => {
    await page.locator("input[type=file]").first().setInputFiles("public/social-preview.png");
  };

  await open();
  const width = page.getByLabel("Width (px)", { exact: true });
  await width.fill("320");
  await expect(page.getByLabel("Height (px)", { exact: true })).toHaveValue("160");
  await width.press("Tab");
  await expect(width).toHaveValue("320");
  await expect(page.locator(".bench")).toContainText("320 × 160");
  const ready = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PNG" }).click();
  const image = await ready;
  const data = await (await import("node:fs/promises")).readFile(await image.path());
  expect(data.readUInt32BE(16)).toBe(320);
  expect(data.readUInt32BE(20)).toBe(160);
  await start(page, "crop");
  await open();
  await page.locator(".bench select").first().selectOption({ label: "Square · 1:1" });
  await expect(width).toHaveValue("512");
  await expect(page.getByLabel("Height (px)", { exact: true })).toHaveValue("512");
  await start(page, "compress");
  await open();
  await expect(page.getByRole("button", { name: /Download (JPG|WEBP)/ })).toBeEnabled();
  await start(page, "extract");
  await open();
  await expect(page.locator(".sample").first()).toBeVisible();
});

test("JSON, YAML, CSV, regex worker, QR generation and code formatting", async ({ page }) => {
  await start(page, "file");
  const output = page.locator(".output textarea");

  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "names.csv", mimeType: "text/csv", buffer: Buffer.from("name,value\nAlpha,1") });

  await expect(output).toHaveValue(/"name": "Alpha"/);
  await page.getByRole("combobox", { name: "To", exact: true }).selectOption("YAML");
  await expect(output).toHaveValue(/name: Alpha/);
  await start(page, "regex");
  await expect(output).toHaveValue(/#753eff/);
  await page.getByRole("textbox", { name: "Pattern", exact: true }).fill("[");
  await expect(page.getByRole("alert")).toBeVisible();
  await start(page, "qr");
  await expect(page.locator(".stage img")).toHaveJSProperty("complete", true);
  await start(page, "format");
  await expect(output).toHaveValue(/const colors = /);
});

test("palette locks, color conversion, contrast and live CSS updates", async ({ page }) => {
  await start(page, "palette");
  await page.getByRole("button", { name: "Lock color 1", exact: true }).click();
  await page.getByRole("button", { name: "Generate palette" }).click();
  await expect(page.locator("pre")).toContainText("#384A8F");
  await start(page, "color");
  await page.getByLabel("CSS color").fill("#ff0000");
  await expect(page.locator("pre").first()).toHaveText("#FF0000");
  await start(page, "contrast");
  const fg = page.getByLabel("Text hex");
  const bg = page.getByLabel("Background hex");
  await fg.fill("#000000");
  await fg.press("Enter");
  await bg.fill("#ffffff");
  await bg.press("Enter");
  await expect(page.locator(".metric")).toContainText("21.00:1");
  await start(page, "gradient");
  await page.getByRole("button", { name: "Add color" }).click();
  await expect(page.locator("pre")).toContainText("#ffcc66");
});

test("Markdown and SVG previews, static HTML and generated favicon archive", async ({ page }) => {
  await start(page, "markdown");
  await page.locator(".editor textarea").fill("# Preview");
  await expect(page.frameLocator("iframe").getByRole("heading")).toHaveText("Preview");
  await start(page, "html");
  await expect(page.locator("iframe")).toHaveAttribute("sandbox", "");
  await expect(page.frameLocator("iframe").getByRole("heading")).toHaveText("Hello, world!");
  await start(page, "svg");
  await expect(page.locator(".svg-preview img")).toHaveJSProperty("complete", true);
  await start(page, "favicon");
  await page.locator("input[type=file]").setInputFiles("public/favicon-48x48.png");
  await expect(page.getByRole("button", { name: "Download ZIP" })).toBeEnabled();
});
