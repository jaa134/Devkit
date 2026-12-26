import { canvasFor, encode, extension } from "./canvas";
import { decodeImage } from "../shared/files";
import { zipSync, strToU8 } from "fflate";

export type ExportFormat = "png" | "jpeg" | "webp" | "avif" | "auto";

export function widths(value: string, natural: number) {
  const numbers = value
    .trim()
    .split(/[,\s]+/)
    .map(Number);

  if (!numbers.length || numbers.length > 16 || !numbers.every((x) => Number.isSafeInteger(x) && x > 0 && x <= 16384))
    throw Error("Enter up to 16 positive integer widths, separated by commas.");
  return [...new Set(numbers.map((n) => Math.min(n, natural)))].sort((a, b) => a - b);
}

export function baseName(file: File) {
  return file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-") || "image";
}

export function batchName(pattern: string, file: File, index: number) {
  const stem = (pattern.trim() || "{name}-{n}")
    .replaceAll("{name}", baseName(file))
    .replaceAll("{n}", String(index + 1))
    .replaceAll("{nnn}", String(index + 1).padStart(3, "0"))
    .replace(/[^a-zA-Z0-9_-]+/g, "-");

  return stem || "image-" + (index + 1);
}

export type ArchiveOptions =
  | { mode: "batch"; format: ExportFormat; quality: number; size: number; pattern: string; renameOnly: boolean }
  | { mode: "responsive"; format: ExportFormat; quality: number; list: string }
  | { mode: "sprite"; size: number; columns: number };

export async function bundle(files: File[], options: ArchiveOptions, progress: (n: number) => void) {
  const size = options.mode === "responsive" ? 0 : options.size;
  const cols = options.mode === "sprite" ? options.columns : 1;

  const sprite =
    options.mode === "sprite"
      ? canvasFor(Math.min(files.length, cols) * size, Math.ceil(files.length / cols) * size)
      : undefined;

  const items: Record<string, Uint8Array> = Object.create(null);
  let markup = "";
  const css: string[] = [];

  for (const [i, file] of files.entries()) {
    if (options.mode === "batch" && options.renameOnly) {
      const ext = file.name.match(/\.[a-z0-9]+$/i)?.[0] || "";
      const name = batchName(options.pattern, file, i) + ext;
      if (Object.hasOwn(items, name)) throw Error("Duplicate name. Include {n} in the pattern.");
      items[name] = new Uint8Array(await file.arrayBuffer());
      progress(i + 1);
      continue;
    }

    const image = await decodeImage(file);

    try {
      const w = image.naturalWidth,
        h = image.naturalHeight;

      if (options.mode === "sprite" && sprite) {
        const x = (i % cols) * size,
          y = Math.floor(i / cols) * size;

        const ratio = Math.min(size / w, size / h);
        sprite.drawImage(image, x + (size - w * ratio) / 2, y + (size - h * ratio) / 2, w * ratio, h * ratio);

        css.push(
          ".icon-" +
            baseName(file) +
            "-" +
            (i + 1) +
            " { background: url('sprite.png') -" +
            x +
            "px -" +
            y +
            "px; display: inline-block; width: " +
            size +
            "px; height: " +
            size +
            "px; }",
        );
      } else if (options.mode !== "sprite") {
        const { format, quality, mode } = options;
        const variants = mode === "responsive" ? widths(options.list, w) : [Math.min(options.size || w, w)];
        const sources: string[] = [];

        for (const width of variants) {
          const ctx = canvasFor(width, Math.max(1, Math.round((width * h) / w)));

          if (format === "jpeg") {
            ctx.fillStyle = "white";
            ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
          }

          ctx.drawImage(image, 0, 0, width, ctx.canvas.height);
          const blob = await encode(ctx.canvas, format, quality);

          const name =
            (mode === "responsive" ? baseName(file) + "-" + width : batchName(options.pattern, file, i)) +
            "." +
            extension(blob);

          if (Object.hasOwn(items, name)) throw Error("Duplicate name. Include {n} in the pattern.");
          items[name] = new Uint8Array(await blob.arrayBuffer());
          sources.push(name + " " + width + "w");
        }

        if (mode === "responsive") {
          markup =
            '<img src="' +
            sources.at(-1)!.split(" ")[0] +
            '"\n  srcset="' +
            sources.join(",\n          ") +
            '"\n  sizes="100vw"\n  width="' +
            w +
            '" height="' +
            h +
            '" alt="">';

          items["picture.html"] = strToU8(markup);
        }
      }
    } finally {
      URL.revokeObjectURL(image.src);
    }

    progress(i + 1);
  }

  if (sprite) {
    items["sprite.png"] = new Uint8Array(await (await encode(sprite.canvas)).arrayBuffer());
    markup = css.join("\n");
    items["sprite.css"] = strToU8(markup);
  }

  return {
    zip: new Blob([new Uint8Array(zipSync(items, { level: 0 }))], { type: "application/zip" }),
    markup,
    files: Object.keys(items),
  };
}

// Full-severity linear RGB transforms from Machado, Oliveira and Fernandes (2009).
export const matrices = {
  Protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  Deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  Tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
  Grayscale: [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722],
};

const linear = Array.from({ length: 256 }, (_, i) =>
  i / 255 <= 0.04045 ? i / 3294.6 : ((i / 255 + 0.055) / 1.055) ** 2.4,
);

const srgb = (v: number) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

export function transformPixels(data: Uint8ClampedArray, key: string, tolerance: number, matrix?: number[]) {
  const color = Number.parseInt(key.slice(1), 16);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]!,
      g = data[i + 1]!,
      b = data[i + 2]!;

    if (matrix) {
      for (let c = 0; c < 3; c++) {
        const j = c * 3;
        data[i + c] = srgb(linear[r]! * matrix[j]! + linear[g]! * matrix[j + 1]! + linear[b]! * matrix[j + 2]!);
      }
    } else if ((r - (color >> 16)) ** 2 + (g - ((color >> 8) & 255)) ** 2 + (b - (color & 255)) ** 2 <= tolerance ** 2)
      data[i + 3] = 0;
  }
}
