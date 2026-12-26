import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { unzipSync } from "fflate";
import { tools } from "../../lib/catalog";

async function go(page: Page, id: string) {
  await page.goto("/#" + id);
  await expect(page.locator(".tool-heading h1")).toHaveText(tools.find((t) => t.id === id)!.title);
  await expect(page.locator(".bench").first().locator("button,input,textarea").first()).toBeAttached();
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const editor = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });
const dataFile = "public/favicon-48x48.png";

async function save(page: Page, name: RegExp) {
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name }).click();
  return readFile(await (await event).path());
}

async function split(page: Page, name: string) {
  await button(page, "Split view").click();
  const search = page.getByRole("combobox", { name: "Search second tool" });
  await search.fill(name);
  await search.press("Enter");
  await expect(page.locator(".tool-heading h2")).toHaveText(name);
}

test("diff views show changes only, highlight inline edits, swap, clear, and filter JSON", async ({ page }) => {
  await go(page, "diff");

  const a = editor(page, "Original"),
    b = editor(page, "Modified");

  await a.fill("red\nfixed\nblue\n");
  await b.fill("reed\nfixed\nblue2\n");
  await page.getByLabel("Diff view").selectOption({ label: "Side by side" });
  await expect(page.locator(".hot")).toHaveCount(2);
  await expect(page.locator(".diff .line")).toHaveCount(3);
  await page.getByLabel("Changes only").check();
  await expect(page.locator(".diff .line")).toHaveCount(2);
  await button(page, "Next change").click();
  await expect(page.locator(".line.selected")).toHaveAttribute("data-change", "2");
  await button(page, "Previous change").click();
  await button(page, "Swap").click();
  await expect(a).toHaveValue("reed\nfixed\nblue2\n");
  await button(page, "Clear both").click();
  await expect(a).toHaveValue("");
  await expect(b).toHaveValue("");
  await a.fill('[{"id":1,"x":1},{"id":2}]');
  await b.fill('[{"id":2},{"id":1,"x":2}]');
  await page.locator(".json-options summary").click();
  await page.getByLabel("Match arrays by ID").check();
  await page.getByLabel("Ignore properties").fill("x");
  await expect(page.getByText("No differences", { exact: true })).toBeVisible();
});

test("linked results, split resizing, active tabs and saved layouts keep the primary text", async ({ page }) => {
  await go(page, "json");
  await button(page, "Add JSON Formatter to favorites").click();
  await expect(button(page, "Remove JSON Formatter from favorites")).toBeVisible();
  await editor(page, "Input").fill('{"total":43}');
  await split(page, "JSON to Zod");
  await button(page, "Live link").click();
  await expect(editor(page, "JSON input")).toHaveValue(/"total": 43/);
  await expect(editor(page, "JSON input")).not.toBeEditable();
  const divider = page.getByRole("separator", { name: "Resize split panels" });

  if (await divider.isVisible()) {
    await divider.press("ArrowRight");
    await expect(divider).toHaveAttribute("aria-valuenow", "55");
  }

  await editor(page, "Input").fill('{"answer":42}');
  await expect(editor(page, "Zod schema")).toHaveValue(/"answer": z.number/);
  await button(page, "Unlink").click();
  await expect(editor(page, "JSON input")).toBeEditable();
  await button(page, "Workspace settings").click();
  await page.getByLabel("Layout name").fill("Model");
  await button(page, "Save layout").click();
  await button(page, "Close dialog").click();
  await button(page, "New tab").click();
  const query = page.getByLabel("Find actions and tools");
  await query.fill("Image Resizer");
  await query.press("Enter");
  await expect(page.locator(".tool-heading h1")).toHaveText("Image Resizer");
  await button(page, "JSON Formatter").click();
  await expect(editor(page, "Input")).toHaveValue('{"answer":42}');
  await expect(editor(page, "JSON input")).toHaveValue(/"answer": 42/);
  await page.reload();
  await button(page, "Workspace settings").click();
  await page.locator(".layout-btn", { hasText: "Model" }).click();
  await expect(page.locator(".tool-heading h2")).toHaveText("JSON to Zod");
  if (await divider.isVisible()) await expect(divider).toHaveAttribute("aria-valuenow", "55");
});

test("editor preferences and opt-in drafts persist, command actions and focus mode work", async ({ page }) => {
  await go(page, "json");
  await editor(page, "Input").fill('{"draft":91}');
  expect(await page.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith("devkit-draft/")))).toBe(false);
  await button(page, "Workspace settings").click();
  await page.getByLabel("Auto-save editor drafts").check();
  await page.getByLabel("Line numbers").check();
  await page.getByLabel("Word wrap").uncheck();
  await page.getByLabel("Font size").selectOption({ label: "16 px" });
  await page.getByRole("dialog").getByLabel("Indentation").selectOption({ label: "4 spaces" });
  await button(page, "Close dialog").click();
  await page.reload();
  const input = editor(page, "Input");
  await expect(input).toHaveValue('{"draft":91}');
  await expect(input).toHaveCSS("font-size", "16px");
  await expect(input).toHaveAttribute("wrap", "off");
  await expect(page.locator(".editor .gutter")).toBeVisible();
  await button(page, "Focus mode").click();
  await expect(page.locator(".shell>header")).toBeHidden();
  await page.keyboard.press("Control+Shift+p");
  const query = page.getByLabel("Find actions and tools");
  await query.fill("Format input");
  await query.press("Enter");
  await expect(input).toHaveValue('{\n    "draft": 91\n}');
  await button(page, "Command palette").click();
  await query.fill("Clear input");
  await query.press("Enter");
  await expect(input).toHaveValue("");
  await button(page, "Exit focus mode").click();
  await expect(page.locator(".shell>header")).toBeVisible();
});

test("schema validation, JSONPath filters and locale reports work with pasted data", async ({ page }) => {
  await go(page, "schema");
  await expect(page.locator(".output")).toContainText("Valid · Matches schema");
  await editor(page, "JSON input").fill('{"project":42}');
  await expect(page.locator(".output")).toContainText("Invalid");
  await go(page, "jsonpath");
  await page.getByLabel("JSONPath expression").fill("$.tools[?@.active == true].name");
  await expect(page.locator(".output textarea")).toHaveValue('[\n  "Resize"\n]');
  await page.getByLabel("Return").selectOption({ label: "Paths" });
  await expect(page.locator(".output textarea")).toHaveValue(/tools.*0.*name/);
  await go(page, "i18n");
  await expect(page.locator(".output")).toContainText("Missing · nav.save");
  await expect(page.locator(".output")).toContainText("Placeholders · welcome");
});

test("selector, token and HTML checks respond to edits, fonts and icons export", async ({ page }) => {
  await go(page, "specificity");
  await editor(page, "Selectors · one per line").fill("#x\n.x");
  await expect(page.locator("td").first()).toHaveText("#x");
  await go(page, "variables");
  await expect(page.locator(".bench .scroll")).toContainText("Missing");
  await go(page, "audit");
  await editor(page, "HTML").fill('<input id="username"><button></button>');
  await expect(page.locator(".bench")).toContainText("2 findings");
  await editor(page, "HTML").fill('<input aria-label="Username"><button>OK</button>');
  await expect(page.locator(".bench")).toContainText("0 findings");
  await go(page, "fonts");
  await button(page, "Swap fonts").click();
  await expect(page.locator(".output pre")).toContainText('h1 { font-family: "DM Sans Variable"');
  await go(page, "icons");
  await page.locator(".bench input[type=search]").fill("camera");
  await button(page, "Camera").click();
  await page.getByLabel("Use currentColor").check();
  const file = await save(page, /^Save$/);
  expect(file.toString()).toContain('stroke="currentColor"');
  expect(file.toString()).not.toContain("data-v-");
});

test("table edits, sorting, filtering and local gzip sizes", async ({ page }) => {
  await go(page, "csv");
  await button(page, "Sort by Uses").click();
  await expect(page.locator("tbody textarea").first()).toHaveValue("Tooltip");
  const cell = page.getByLabel("Component row 3");
  await cell.fill("Badge");
  await cell.blur();
  await page.getByLabel("Filter rows").fill("Badge");
  const file = await save(page, /Export 1 rows/);
  expect(file.toString()).toContain("Badge,Ready,7");
  expect(file.toString()).not.toContain("Dialog");
  await go(page, "bundle");

  await page
    .locator(".bench input[type=file]")
    .setInputFiles({ name: "main.js", mimeType: "application/javascript", buffer: Buffer.from("a".repeat(10000)) });

  await expect(page.locator("tbody")).toContainText("main.js");
  await expect(page.locator("tbody td").nth(2)).toHaveText(/^\d+ B$/);
});

test("AVIF export, automatic comparison, preset dimensions and named archives", async ({ page, browserName }) => {
  await go(page, "compress");
  await page.locator(".bench input[type=file]").setInputFiles(dataFile);
  await page.getByLabel("Output format").selectOption("avif");
  // Headless Firefox on macOS prompts for AVIF instead of reporting a download event.
  await expect(button(page, "Download AVIF")).toBeEnabled();
  const single = unzipSync(await save(page, /^Save ZIP$/));
  const avif = Buffer.from(single["favicon-48x48.avif"]!);
  expect(avif.subarray(4, 12).toString()).toBe("ftypavif");

  if (browserName !== "firefox") expect(await save(page, /Download AVIF/)).toEqual(avif);
  else {
    const exported = await page.evaluate(async () => {
      const blobUrl = await new Promise<string>((resolve) => {
        document.addEventListener(
          "click",
          (e) => {
            const link = e.target;

            if (link instanceof HTMLAnchorElement && link.download.endsWith(".avif")) {
              e.preventDefault();
              resolve(link.href);
            }
          },
          true,
        );

        const button = [...document.querySelectorAll("button")].find((b) => b.textContent.includes("Download AVIF"));
        button?.click();
      });

      return [...new Uint8Array(await (await fetch(blobUrl)).arrayBuffer())];
    });

    expect(Buffer.from(exported)).toEqual(avif);
  }

  await page.getByLabel("Output format").selectOption("auto");
  await expect(page.locator(".bench strong", { hasText: /AVIF/ })).toBeVisible();
  const formats = unzipSync(await save(page, /All formats ZIP/));
  expect(Object.keys(formats)).toContain("favicon-48x48.avif");
  expect(Object.keys(formats)).toContain("favicon-48x48.png");
  await go(page, "resize");
  await page.locator(".bench input[type=file]").setInputFiles(dataFile);
  await page.getByLabel("Social preset").selectOption("Open Graph");
  const png = await save(page, /Download PNG/);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  await go(page, "batch");
  await page.locator(".bench input[multiple]").setInputFiles([dataFile, "public/favicon-32x32.png"]);
  await page.getByLabel("Filename pattern").fill("hero-{nnn}");
  await page.getByLabel(/Rename only/).check();
  await button(page, "Generate ZIP").click();
  const files = unzipSync(await save(page, /Download ZIP/));
  expect(Object.keys(files)).toEqual(["hero-001.png", "hero-002.png"]);
  expect(Buffer.from(files["hero-001.png"]!)).toEqual(await readFile(dataFile));
});

test("pixel diff, restoration brush and watermark change the output pixels", async ({ page }) => {
  await go(page, "pixeldiff");
  await page.locator(".bench input[multiple]").setInputFiles([dataFile, "public/favicon-32x32.png"]);

  await expect(page.getByRole("status").filter({ hasText: /changed pixels/ })).toContainText(
    /[1-9][\d,]* changed pixels/,
  );

  await go(page, "remove");

  const square = await page.evaluate(() => {
    const el = document.createElement("canvas");
    el.width = el.height = 64;
    const ctx = el.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 64, 64);
    return el.toDataURL().split(",")[1]!;
  });

  await page
    .locator(".bench input[type=file]")
    .setInputFiles({ name: "test.png", mimeType: "image/png", buffer: Buffer.from(square, "base64") });

  const canvas = page.locator(".bench canvas");

  const alpha = () =>
    canvas.evaluate((el) => (el as HTMLCanvasElement).getContext("2d")!.getImageData(32, 32, 1, 1).data[3]);

  await button(page, "Download PNG").waitFor();
  await expect.poll(alpha).toBe(0);
  await page.getByLabel("Preview tool").selectOption("restore");
  await canvas.click();
  await expect.poll(alpha).toBe(255);
  await button(page, "Undo stroke").click();
  await expect.poll(alpha).toBe(0);
  await go(page, "watermark");

  await page
    .locator(".bench input[type=file]")
    .setInputFiles({ name: "test.png", mimeType: "image/png", buffer: Buffer.from(square, "base64") });

  await page.getByLabel("Text color hex").fill("#000000");
  await page.getByLabel("Text color hex").blur();

  await expect
    .poll(() =>
      canvas.evaluate((el) =>
        (el as HTMLCanvasElement)
          .getContext("2d")!
          .getImageData(0, 0, 64, 64)
          .data.some((v) => v < 255),
      ),
    )
    .toBe(true);

  expect((await save(page, /Download PNG/)).readUInt32BE(16)).toBe(64);
});
