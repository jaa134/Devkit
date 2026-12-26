import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import type * as Axe from "axe-core";
import { chromium, type Locator, type Page } from "playwright";
import { tools } from "../lib/catalog";

const output = process.argv[2] || "test-results/design";
const base = process.env.DEVKIT_URL || "http://127.0.0.1:4386/";

const images =
  "compress resize convert crop extract favicon remove batch compare responsive sprite exif vision filter pixeldiff watermark".split(
    " ",
  );

const sample = "public/social-preview.png";
const font = "node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2";
const engine = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

const poses = [
  ["desktop", 1366, 820],
  ["mobile", 390, 844],
  ["compact", 320, 740],
  ["split", 1152, 820],
  ["narrow", 960, 800],
] as const;

const browser = await chromium.launch();
mkdirSync(output, { recursive: true });

async function measure(page: Page, bench: Locator, id: string, mode: string, loaded: boolean) {
  const metrics = await bench.evaluate((b) => {
    const controls = [...b.querySelectorAll("input:not([type=file]),button,select,textarea,summary")].filter(
      (c) => c.getBoundingClientRect().width,
    );

    const bottom = Math.round(b.getBoundingClientRect().bottom + scrollY);

    const tiny = controls.filter(
      (c) => Math.min(c.getBoundingClientRect().width, c.getBoundingClientRect().height) < 24,
    );

    const clipped = controls.filter((c) => c.matches("button,summary") && c.scrollWidth > c.clientWidth + 2);

    const first = b.querySelector(
      ".output,.formatted,.stage,.code-block,canvas,.scroll,.diff,.paper,.result,.formatted-value,.sample,.metric,.mix",
    );

    const describe = (el: Element) =>
      el.getAttribute("aria-label") ||
      el.textContent?.trim().slice(0, 40) ||
      el.parentElement?.textContent?.trim().slice(0, 40);

    return {
      pageOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
      panelOverflow: Math.max(0, b.scrollWidth - b.clientWidth),
      bottom,
      top: Math.round(b.getBoundingClientRect().top + scrollY),
      controls: controls.length,
      tiny: tiny.map(describe),
      clipped: clipped.map(describe),
      result: first ? Math.round(first.getBoundingClientRect().top + scrollY) : null,
      errors: [...b.querySelectorAll(".error")].map((c) => c.textContent?.trim()),
    };
  });

  const issues =
    mode === "desktop" || mode === "mobile"
      ? await page.evaluate(async () => {
          const axe = (window as unknown as { axe: typeof Axe }).axe;

          const report = await axe.run(document, {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
            resultTypes: ["violations"],
          });

          return report.violations.map((rule) => ({
            rule: rule.id,
            nodes: rule.nodes.map((n) => [n.target.join(" "), n.failureSummary?.slice(0, 240)]),
          }));
        })
      : [];

  return { id, mode, loaded, ...metrics, issues };
}

async function audit(split: boolean) {
  const page = await browser.newPage({
    viewport: { width: split ? 1152 : 1366, height: 820 },
    reducedMotion: "reduce",
  });

  const records: Awaited<ReturnType<typeof measure>>[] = [];
  const errors: string[] = [];
  page.setDefaultTimeout(5000);
  // tsx preserves function names via a helper that Playwright doesn't serialize.
  await page.addInitScript("window.__name = fn => fn");
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto(base + (split ? "#count" : "#all"), { waitUntil: "networkidle" });
  await page.addScriptTag({ path: engine });

  await page.addStyleTag({
    content:
      "*{scroll-behavior:auto!important;transition:none!important;animation:none!important;caret-color:transparent!important}",
  });

  for (const item of tools) {
    const { id, title } = item;

    try {
      if (split) {
        if (id === "count") {
          await page.goto(base + "#case");
          await page.locator(".tool-heading h1").filter({ hasText: "Case Converter" }).waitFor();
        }

        await page.setViewportSize({ width: 1152, height: 820 });
        await page.locator(".split-trigger").click();
        await page.locator("#option-" + id).click();
      } else {
        await page.setViewportSize({ width: 1366, height: 820 });
        await page.goto(base + "#" + id);
      }

      const pane = page.locator(".tool-pane").nth(split ? 1 : 0);
      await pane.getByRole("heading", { name: title, exact: true }).first().waitFor();
      const bench = pane.locator(".bench");
      await bench.locator("input,textarea,button,select").first().waitFor({ state: "attached" });

      const fixture = images.includes(id)
        ? ["compare", "pixeldiff"].includes(id)
          ? [sample, "public/favicon-48x48.png"]
          : sample
        : id === "data"
          ? "public/favicon-48x48.png"
          : id === "font"
            ? font
            : id === "bundle"
              ? "public/notices.txt"
              : "";

      if (fixture) {
        records.push(await measure(page, bench, id, split ? "split-empty" : "empty", false));
        await bench.locator("input[type=file]").first().setInputFiles(fixture);
      }

      await page.waitForTimeout(fixture ? 350 : 220);

      for (const [name, width, height] of poses) {
        if (split !== (name === "split" || name === "narrow")) continue;
        await page.setViewportSize({ width, height });

        if (split) {
          const divider = page.getByRole("separator", { name: "Resize split panels" });
          if (name === "narrow") await divider.press("End");
          else await divider.dblclick({ position: { x: 8, y: 30 } });
        }

        await page.evaluate(async () => {
          await document.fonts.ready;
          window.scrollTo(0, 0);
          await new Promise(requestAnimationFrame);
        });

        const row = await measure(page, bench, id, name, !!fixture);
        records.push(row);
        if (name !== "compact" && name !== "narrow" && !process.env.NO_SHOTS)
          await page.screenshot({ path: join(output, name + "-" + id + ".png"), animations: "disabled" });
        if (row.pageOverflow || row.panelOverflow || row.issues.length || row.clipped.length || row.errors.length)
          console.log(
            name,
            id,
            row.pageOverflow,
            row.panelOverflow,
            row.issues.map((i) => i.rule).join(","),
            row.clipped,
            row.errors,
          );
      }
    } catch (e) {
      errors.push(id + " " + String(e).slice(0, 320));
      console.log("Error", errors.at(-1));
    }

    writeFileSync(join(output, split ? "split.json" : "solo.json"), JSON.stringify({ records, errors }, null, 2));
  }

  if (
    errors.length ||
    records.some(
      (row) =>
        row.pageOverflow ||
        row.panelOverflow ||
        row.clipped.length ||
        row.tiny.length ||
        row.issues.length ||
        row.errors.length,
    )
  )
    process.exitCode = 1;
  await page.close();
}

try {
  await Promise.all([audit(true), audit(false)]);
} finally {
  await browser.close();
}
