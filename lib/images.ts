export function limit(value: number, max: number, min = 1) {
  return Math.max(min, Math.min(max, Math.round(value) || 0));
}

export function cropFor(w: number, h: number, aspect: number) {
  const width = limit((aspect ? Math.min(w, h * aspect) : w) * 0.8, w);
  const height = limit(aspect ? width / aspect : h * 0.8, h);
  return { width, height, x: Math.floor((w - width) / 2), y: Math.floor((h - height) / 2) };
}

export function canvasFor(width: number, height: number) {
  if (width < 1 || height < 1 || width > 16384 || height > 16384 || width * height > 48000000)
    throw Error("Choose smaller dimensions. The output is limited to 48 megapixels and 16,384 pixels per side.");
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("This image is too large for your browser.");
  ctx.imageSmoothingQuality = "high";
  return ctx;
}

export async function encode(canvas: HTMLCanvasElement, type = "png", quality = 90) {
  const mime = "image/" + type;
  const result = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, quality / 100));
  if (!result || result.type !== mime)
    throw Error("This browser cannot export that format or size. Try PNG or a smaller size.");
  return result;
}

export async function iconPack(src: HTMLImageElement) {
  const { zipSync } = await import("fflate");
  const files: Record<string, Uint8Array> = {};

  for (const size of [16, 32, 48, 180, 192, 512]) {
    const ctx = canvasFor(size, size);
    const scale = size / Math.max(src.naturalWidth, src.naturalHeight);
    const w = src.naturalWidth * scale;
    const h = src.naturalHeight * scale;
    ctx.drawImage(src, (size - w) / 2, (size - h) / 2, w, h);
    const image = await encode(ctx.canvas);
    const name = size === 180 ? "apple-touch-icon.png" : "icon-" + size + ".png";
    files[name] = new Uint8Array(await image.arrayBuffer());
  }

  return new Blob([new Uint8Array(zipSync(files))], { type: "application/zip" });
}

export function extractColors(image: HTMLImageElement, count: number) {
  const scale = Math.min(1, 180 / Math.max(image.naturalWidth, image.naturalHeight));

  const ctx = canvasFor(
    Math.max(1, Math.round(image.naturalWidth * scale)),
    Math.max(1, Math.round(image.naturalHeight * scale)),
  );

  const { width, height } = ctx.canvas;
  ctx.drawImage(image, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const bins = new Map<number, { r: number; g: number; b: number; n: number }>();

  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3]! < 128) continue;

    const r = pixels[i]!,
      g = pixels[i + 1]!,
      b = pixels[i + 2]!;

    const key = (r >> 4) * 256 + (g >> 4) * 16 + (b >> 4);
    const entry = bins.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    entry.r += r;
    entry.g += g;
    entry.b += b;
    entry.n++;
    bins.set(key, entry);
  }

  const ranked = [...bins.values()].sort((a, b) => b.n - a.n).map(({ r, g, b, n }) => [r / n, g / n, b / n]);
  const chosen: number[][] = [];

  for (const distance of [60, 30, 0]) {
    for (const rgb of ranked) {
      if (chosen.length >= count) break;
      if (chosen.every((other) => Math.hypot(...other.map((c, j) => c - rgb[j]!)) > distance)) chosen.push(rgb);
    }
  }

  return chosen
    .map((rgb) => "#" + rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join(""))
    .map((hex) => hex.toUpperCase());
}

// Canvas encoders vary across browsers. Only accept a size measured on the encoded blob.
export async function fitImage(target: number, render: (quality: number) => Promise<Blob>, current: () => boolean) {
  if (!Number.isFinite(target) || target < 1) throw Error("Enter a positive target size.");

  let low = 1,
    high = 100;

  let best: { blob: Blob; quality: number } | undefined;
  let smallest: typeof best;

  while (low <= high && current()) {
    const quality = Math.floor((high + low) / 2);
    const blob = await render(quality);
    if (!current()) return;
    if (!smallest || blob.size < smallest.blob.size) smallest = { blob, quality };
    if (blob.size <= target) {
      best = { blob, quality };
      low = quality + 1;
    } else high = quality - 1;
  }

  return best || smallest;
}
