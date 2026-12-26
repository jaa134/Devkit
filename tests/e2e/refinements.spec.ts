import { expect, test, type Page } from "@playwright/test";

async function start(page: Page, id: string) {
  await page.goto("/#" + id);
  await expect(page.locator(".app")).toHaveAttribute("data-ready", "true");
  await expect(page.locator(".bench")).toBeVisible();
}

test("closing a split by either button or Escape preserves the first editor", async ({ page }) => {
  await start(page, "pretty");
  const editor = page.getByLabel("Input", { exact: true }).first();
  const original = '{"unfinished":"preserve me"}';
  await editor.fill(original);
  const select = page.getByRole("button", { name: "Split view", exact: true });

  for (const action of ["toolbar", "panel", "keyboard"]) {
    await select.click();
    const search = page.getByRole("combobox", { name: "Search second tool" });
    await search.fill("gradient");
    await search.press("Enter");
    await expect(page.getByRole("heading", { name: "Gradient Generator" })).toBeVisible();
    await expect(page.locator(".bench")).toHaveCount(2);
    if (action === "toolbar") await page.getByRole("button", { name: "Close split view" }).click();
    if (action === "panel") await page.getByRole("button", { name: "Close Gradient Generator panel" }).click();

    if (action === "keyboard") {
      await page.getByRole("button", { name: "Change tool in second panel" }).click();

      await expect(page.getByRole("listbox").getByRole("option", { selected: true })).toHaveAccessibleName(
        "Gradient Generator CSS",
      );

      await page.keyboard.press("Escape");
      await expect(page.locator(".bench")).toHaveCount(2);
      await page.keyboard.press("Control+k");
      await page.keyboard.press("Escape");
      await expect(page.locator(".bench")).toHaveCount(2);
      await page.keyboard.press("Escape");
    }

    await expect(select).toBeVisible();
    await expect(page.locator(".bench")).toHaveCount(1);
    await expect(editor).toHaveValue(original);
    await expect(page).toHaveURL(/#pretty$/);
  }
});

test("send into a split, edit a saved result and reopen it after deleting and undoing", async ({ page }) => {
  await start(page, "json");
  await page.getByLabel("Input", { exact: true }).fill('{"tone":"blue"}');
  await expect(page.locator(".output textarea")).toHaveValue(/blue/);
  await page.getByRole("button", { name: "Send to another tool" }).click();
  await expect(page.getByLabel("Open in split view")).toBeChecked();
  await page.getByRole("dialog").getByText("JSON to TypeScript").click();
  await expect(page.locator(".bench").last().locator("pre")).toContainText("tone: string");
  await page.getByRole("button", { name: "Close split view" }).click();
  await page.getByRole("button", { name: "Save snippet" }).click();
  await page.getByLabel("Snippet name").fill("Theme");
  await page.getByText("Save to this browser").click();
  await page.getByRole("button", { name: "Edit Theme" }).click();
  await page.getByLabel("Snippet name").fill("Panel");
  await page.getByLabel("Snippet content").fill('{"accent":"purple"}');
  await page.getByText("Save changes").click();
  await page.reload();
  await page.getByRole("button", { name: "Saved workspace" }).click();
  const search = page.getByLabel("Search saved snippets");
  await search.fill("blue");
  await expect(page.getByText("No matching snippets.")).toBeVisible();
  await search.fill("purple");
  await page.getByRole("button", { name: "Delete Panel" }).click();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await page.getByRole("button", { name: "Open with" }).click();
  await page.getByRole("dialog").getByText("JSON Tree Explorer").click();
  await expect(page.locator(".tree")).toContainText("purple");
});

test("invalid JSON keeps its language and locates the issue, and Clear can be undone", async ({ page }) => {
  await start(page, "pretty");
  const editor = page.getByLabel("Input", { exact: true });
  const invalid = '{\n  "accent": "red",\n}';
  await editor.fill(invalid);
  await page.getByRole("button", { name: "Line 2, column 18" }).click();
  expect(await editor.evaluate((el) => (el as HTMLTextAreaElement).selectionStart)).toBe(invalid.indexOf(","));
  await page.keyboard.press("Backspace");
  await expect(page.locator(".formatted pre")).toContainText("red");
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await page.getByRole("button", { name: "Undo clear" }).click();
  await expect(editor).toHaveValue(invalid.replace(",", ""));

  await page
    .locator(".bench input[type=file]")
    .setInputFiles({ name: "query.sql", mimeType: "text/plain", buffer: Buffer.from("select 1") });

  await expect(page.getByRole("combobox", { name: "Language", exact: true })).toHaveValue("SQL");
});

test("palette editing, history, exports, gradient transfer, and contrast adjustment", async ({ page }) => {
  await start(page, "palette");
  const hex = page.getByLabel("Palette hex 1", { exact: true });
  await hex.fill("#123");
  await hex.press("Enter");
  await expect(hex).toHaveValue("#112233");
  await page.getByRole("button", { name: "Undo palette change" }).click();
  await expect(hex).toHaveValue("#384A8F");
  await page.getByRole("button", { name: "Redo palette change" }).click();
  await expect(hex).toHaveValue("#112233");
  await page.getByLabel("Palette format").selectOption("JSON");
  expect(JSON.parse(await page.locator(".output pre").innerText())["color-1"]).toBe("#112233");
  await page.getByRole("button", { name: "Send to another tool" }).click();
  await page.getByRole("dialog").getByText("Gradient Generator").click();
  await expect(page.locator(".bench").last().locator("pre")).toContainText("#112233");
  await page.getByRole("button", { name: "Close split view" }).click();
  await expect(hex).toHaveValue("#112233");
  await start(page, "contrast");
  await page.getByLabel("Text hex").fill("#999999");
  await page.getByLabel("Background hex").fill("#FFFFFF");
  await page.getByLabel("Background hex").press("Enter");
  await page.getByRole("button", { name: /Use #/ }).click();
  await expect(page.locator(".metric")).toContainText(/4\.[5-9]/);
  await page.getByText("Restore text color").click();
  await expect(page.getByLabel("Text hex")).toHaveValue("#999999");
});

test("compression compares results, meets a byte budget and sends the output alongside", async ({ page }) => {
  await start(page, "compress");
  await page.locator(".bench input[type=file]").setInputFiles("public/social-preview.png");
  await page.getByRole("combobox", { name: "Output format" }).selectOption("jpeg");
  await page.getByRole("combobox", { name: "Compression" }).selectOption("size");
  await page.getByLabel("Target size (KB)").fill("32");
  await expect(page.getByText(/Selected quality/)).toBeVisible();
  const slider = page.getByLabel("Before and after comparison");
  await page.getByRole("button", { name: /Original ·/ }).click();
  await expect(slider).toHaveValue("100");
  await page.getByRole("button", { name: "Compare", exact: true }).click();
  await expect(slider).toHaveValue("50");
  const ready = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download JPG" }).click();
  const file = await ready;
  const { stat } = await import("node:fs/promises");
  expect((await stat(await file.path())).size).toBeLessThanOrEqual(32 * 1024);
  await page.getByLabel("Next image tool").selectOption("resize");
  await page.getByRole("button", { name: "Open image in split view" }).click();
  await page.getByRole("button", { name: "50%", exact: true }).click();
  await expect(page.getByLabel("Width (px)", { exact: true })).toHaveValue("640");
  await page.getByRole("button", { name: "Close split view" }).click();
  await page.getByLabel("Target size (KB)").fill("1");
  await expect(page.getByText(/Target exceeded/)).toBeVisible();
});

test("JSON diff ignores only object order, preserves the inputs and remembers the option", async ({ page }) => {
  await start(page, "diff");
  const setting = page.getByRole("checkbox", { name: "Ignore JSON key order" });
  const original = page.getByRole("textbox", { name: "Original", exact: true });
  const modified = page.getByRole("textbox", { name: "Modified", exact: true });
  const a = '{"layout":{"gap":12,"columns":3},"items":[1,2]}';
  const b = '{"items":[1,2],"layout":{"columns":3,"gap":12}}';
  await expect(setting).not.toBeChecked();
  await original.fill(a);
  await modified.fill(b);
  await expect(page.locator(".diff .removed")).toHaveText(a);
  await setting.check();
  await expect(page.getByText("No differences", { exact: true })).toBeVisible();
  await expect(original).toHaveValue(a);
  await expect(modified).toHaveValue(b);

  await modified.fill(b.replace("12", "16"));
  await expect(page.locator(".diff .removed")).toHaveText('"gap": 12');
  await expect(page.locator(".diff .added")).toHaveText('"gap": 16');
  await modified.fill(b.replace("[1,2]", "[2,1]"));
  await expect(page.locator(".diff .added").first()).toBeVisible();
  await modified.fill('{"bad":}');
  await expect(modified).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("alert").getByRole("button", { name: /Line 1/ })).toBeVisible();
  await expect(page.locator(".diff")).toHaveCount(0);
  await modified.fill("");
  await expect(page.getByText("Enter JSON in both editors to compare.")).toBeVisible();

  await page.reload();
  await expect(setting).toBeChecked();
  await setting.uncheck();
  await modified.fill("plain text");
  await expect(page.locator(".diff .added")).toHaveText("plain text");
  await expect(page.locator(".bench [role=alert]")).toHaveCount(0);
});
