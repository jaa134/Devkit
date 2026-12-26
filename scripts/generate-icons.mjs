import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Braces, ImageDown, SwatchBook } from "@lucide/vue";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
import { chromium } from "@playwright/test";

// Retain the flat, high-contrast logo at tab sizes. ICO stores the same PNGs in a single directory.
function faviconBundle(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;

  images.forEach((image, index) => {
    const entry = 6 + index * 16;
    header[entry] = image.readUInt32BE(16);
    header[entry + 1] = image.readUInt32BE(20);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(image.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += image.length;
  });

  return Buffer.concat([header, ...images]);
}

async function shareCards(page) {
  await page.goto(pathToFileURL(resolve("scripts/social-preview.html")).href);
  const icons = await Promise.all([ImageDown, SwatchBook, Braces].map((icon) => renderToString(h(icon))));

  await page.evaluate(async (symbols) => {
    document.querySelectorAll("li").forEach((row, index) => row.insertAdjacentHTML("afterbegin", symbols[index]));
    await document.fonts.ready;
    if (!document.fonts.check("600 100px Outfit")) throw Error("The preview font failed to load.");
    await document.querySelector("img").decode();
  }, icons);

  for (const [name, width, height] of [
    ["social-wide", 1200, 630],
    ["social-square", 1200, 1200],
    ["social-preview", 1280, 640],
  ]) {
    await page.setViewportSize({ width, height });
    await page.screenshot({ path: "public/" + name + ".png" });
  }
}

const browser = await chromium.launch();

try {
  const page = await browser.newPage();

  async function render(svg, size, path) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:100%;height:100%}</style>${svg}`);
    return page.screenshot({ path, omitBackground: true });
  }

  const favicon = await readFile("public/favicon.svg", "utf8");
  const images = [];

  for (const size of [16, 32, 48]) {
    images.push(await render(favicon, size, `public/favicon-${size}x${size}.png`));
  }

  await writeFile("public/favicon.ico", faviconBundle(images));

  // iOS applies its own rounded corners. Keep the mark inside Android’s safe circle.
  const square = favicon.replace(/ rx="[^"]+"/, "");
  const apple = square.replace("<path ", '<path transform="translate(2 2) scale(.875)" ');
  const maskable = square.replace("<path ", '<path transform="translate(4.8 4.8) scale(.7)" ');
  const pinned = favicon.replace(/ {2}<rect.*\n/, "").replace(/fill="[^"]+"/, 'fill="black"');
  await writeFile("public/icons/pinned-tab.svg", pinned);

  for (const size of [120, 152, 167, 180]) {
    const name = size === 180 ? "apple-touch-icon" : "icons/apple-touch-icon-" + size;
    await render(apple, size, "public/" + name + ".png");
  }

  for (const size of [192, 512]) {
    await render(favicon, size, "public/icons/icon-" + size + ".png");
    await render(maskable, size, "public/icons/maskable-" + size + ".png");
  }

  await shareCards(page);
} finally {
  await browser.close();
}
