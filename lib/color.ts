import { formatHex, formatHex8, formatRgb, formatHsl, parse, oklch, interpolate, wcagContrast } from "culori";

export function colorValues(input: string) {
  const color = parse(input.trim());
  if (!color) return null;
  const o = oklch(color);
  const hex = color.alpha === undefined || color.alpha === 1 ? formatHex(color) : formatHex8(color);

  return {
    HEX: hex.toUpperCase(),
    RGB: formatRgb(color),
    HSL: formatHsl(color),
    OKLCH:
      "oklch(" +
      (o.l * 100).toFixed(2) +
      "% " +
      o.c.toFixed(4) +
      " " +
      (o.h ?? 0).toFixed(2) +
      (o.alpha !== undefined && o.alpha < 1 ? " / " + o.alpha : "") +
      ")",
  };
}

export function contrast(fg: string, bg: string) {
  const ratio = wcagContrast(fg, bg);
  return { ratio, aa: ratio >= 4.5, aaa: ratio >= 7, large: ratio >= 3 };
}

export function scale(hex: string) {
  const mix = interpolate(["#ffffff", hex, "#000000"], "oklab");
  return Array.from({ length: 11 }, (_, i) => formatHex(mix(0.05 + i * 0.09)).toUpperCase());
}

export function generateColors(hue: number, step: number, count: number) {
  return Array.from({ length: count }, (_, i) =>
    formatHex({
      mode: "hsl",
      h: (hue + i * step) % 360,
      s: 0.65 + 0.15 * Math.cos(i),
      l: 0.32 + (0.49 * i) / (count - 1),
    }).toUpperCase(),
  );
}

// Search both lightness directions and check the final, rounded sRGB color.
export function contrastSuggestion(foreground: string, background: string, target: number) {
  if (wcagContrast(foreground, background) >= target) return foreground;
  let best: { distance: number; hex: string } | undefined;

  for (const end of ["#000000", "#ffffff"]) {
    if (wcagContrast(end, background) < target) continue;
    const mix = interpolate([foreground, end], "oklab");

    let low = 0,
      high = 1;

    for (let i = 0; i < 13; i++) {
      const mid = (low + high) / 2;
      if (wcagContrast(formatHex(mix(mid)), background) >= target) high = mid;
      else low = mid;
    }

    const hex = formatHex(mix(high)).toUpperCase();
    const distance = Math.abs(oklch(hex)!.l - oklch(foreground)!.l);
    if (!best || distance < best.distance) best = { hex, distance };
  }

  return best?.hex;
}

export function normalizeHex(value: string) {
  const hex = value
    .trim()
    .match(/^#?([a-f\d]{3}|[a-f\d]{6})$/i)?.[1]
    ?.toUpperCase();

  if (!hex) return;
  return "#" + (hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex);
}
