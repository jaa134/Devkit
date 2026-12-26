import { readFile, writeFile } from "node:fs/promises";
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

function launcherIcon(logo, maskable = false) {
  const scale = maskable ? 8.7 : 10.5;
  return `<svg viewBox="0 0 512 512"><rect width="512" height="512" rx="${maskable ? 0 : 100}" fill="#101116"/><g transform="translate(256 256) scale(${scale}) translate(-18 -18)">${logo}</g></svg>`;
}

const browser = await chromium.launch();

try {
  const page = await browser.newPage();

  async function render(svg, size, path) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:100%}</style>${svg}`);
    return page.screenshot({ path, omitBackground: true });
  }

  const favicon = await readFile("public/favicon.svg", "utf8");
  const images = [];

  for (const size of [16, 32, 48]) {
    images.push(await render(favicon, size, `public/favicon-${size}x${size}.png`));
  }

  await writeFile("public/favicon.ico", faviconBundle(images));

  const logo = favicon.replace(/<svg[^>]*>|<\/svg>/g, "");
  const icon = launcherIcon(logo);
  await render(icon, 180, "public/apple-touch-icon.png");
  await render(icon, 192, "public/icons/icon-192.png");
  await render(icon, 512, "public/icons/icon-512.png");
  await render(launcherIcon(logo, true), 512, "public/icons/maskable-512.png");

  const font = Buffer.from(
    await readFile("node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2"),
  ).toString("base64");

  await page.setViewportSize({ width: 1280, height: 640 });

  await page.setContent(
    `<style>@font-face{font-family:outfit;src:url(data:font/woff2;base64,${font})}body{margin:0;background:#101116;color:#f5f5fc;font:44px outfit;display:grid;place-items:center;height:100vh;text-align:center}b{display:flex;align-items:center;gap:22px;font-size:110px;letter-spacing:-4px}svg{width:104px;height:104px}span{color:#aaa9bc}</style><div><b>${favicon} Devkit</b><span>Frontend Toolkit</span></div>`,
  );

  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/social-preview.png" });
} finally {
  await browser.close();
}
