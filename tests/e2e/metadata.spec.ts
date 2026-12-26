import { expect, test, type APIRequestContext } from "@playwright/test";

// Crawlers and link previews must be able to read the static page.
test.use({ javaScriptEnabled: false });

async function checkPng(request: APIRequestContext, path: string, size: string) {
  const response = await request.get(path);
  expect(response.ok(), path).toBe(true);
  const bytes = await response.body();
  expect(bytes.toString("ascii", 1, 4), path).toBe("PNG");
  expect(bytes.readUInt32BE(16) + "x" + bytes.readUInt32BE(20), path).toBe(size);
}

test("the manifest and Apple links point to install icons of the declared sizes", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/site.webmanifest");
  const manifest = await (await request.get("/site.webmanifest")).json();
  expect(manifest.start_url).toBe("/");
  expect(manifest.display).toBe("standalone");

  for (const purpose of ["any", "maskable"]) {
    for (const sizes of ["192x192", "512x512"]) {
      const icon = manifest.icons.find(
        (entry: { purpose: string; sizes: string }) => entry.purpose === purpose && entry.sizes === sizes,
      );

      expect(icon).toBeDefined();
      await checkPng(request, icon.src, sizes);
    }
  }

  for (const size of [120, 152, 167, 180]) {
    const sizes = size + "x" + size;
    const link = page.locator('link[rel="apple-touch-icon"][sizes="' + sizes + '"]');
    const href = await link.getAttribute("href");
    expect(href).toBeTruthy();
    await checkPng(request, href!, sizes);
  }
});

test("search and sharing metadata use the same canonical site", async ({ page, request }) => {
  await page.goto("/");
  const site = "https://devkit.jacob-alspaw.com/";
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", site);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", site);
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: " + site + "sitemap.xml");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("<loc>" + site + "</loc>");

  const cards = [
    ['meta[property="og:image"]', 0, "social-wide.png", "1200x630"],
    ['meta[property="og:image"]', 1, "social-square.png", "1200x1200"],
    ['meta[name="twitter:image"]', 0, "social-preview.png", "1280x640"],
  ] as const;

  for (const [selector, index, name, sizes] of cards) {
    await expect(page.locator(selector).nth(index)).toHaveAttribute("content", site + name);
    await checkPng(request, "/" + name, sizes);
  }
});
