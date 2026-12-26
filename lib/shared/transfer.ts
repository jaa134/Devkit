import type { ToolId } from "../catalog";

export function swatchValues(text: string) {
  return [...text.matchAll(/#[\da-f]{6}(?![\da-f])/gi)].map((m) => m[0].toUpperCase());
}

export function textTargets(name: string, text = "") {
  const source = text.trimStart();
  const targets: ToolId[] = [];
  const ext = name.split(".").pop()?.toLowerCase();
  const colors = swatchValues(text.slice(0, 20000));
  if (colors.length >= 2 && colors.length <= 12) targets.push("palette", "gradient", "mixer", "matrix");
  if (/^#[a-f\d]{6}$/i.test(source.trim())) targets.push("picker", "color", "tints");
  if (ext === "svg" || /^(?:<\?xml[^>]*>\s*)?<svg\b/i.test(source))
    targets.push("optimize", "component", "svg", "convert", "resize");
  else if (ext === "jsonl" || ext === "ndjson") targets.push("jsonlines");
  else if (ext === "json" || source.startsWith("{") || source.startsWith("["))
    targets.push(
      "pretty",
      "tree",
      "types",
      "json",
      "file",
      "diff",
      "schema",
      "jsonpath",
      "zod",
      "i18n",
      "patch",
      "jsonlines",
    );
  else if (ext === "csv" || ext === "tsv") targets.push("file", "csv", "tablemd");
  else if (ext === "yaml" || ext === "yml") targets.push("file", "pretty");
  else if (ext === "html" || ext === "htm" || /^<(?:!doctype|[a-z])/i.test(source))
    targets.push("viewport", "jsx", "pretty", "headings", "html", "audit");
  else if (ext === "css") targets.push("variables", "pretty", "format");
  else if (ext === "md") targets.push("markdown");
  else if (ext === "sql") targets.push("sql", "pretty");
  else if (/^https?:\/\/\S+$/i.test(source)) targets.push("parseurl", "qr", "url");
  else targets.push("pretty", "markdown");
  targets.push("count", "case", "lines", "replace", "base64", "url", "qr");
  return [...new Set(targets)];
}

export function fileTargets(files: File[]): ToolId[] {
  const file = files[0];
  if (!file) return [];

  if (files.length > 1) {
    if (files.length === 2 && files.every((item) => /\.json$/i.test(item.name)))
      return ["diff", "i18n", "schema", "patch"];
    if (files.every((item) => item.type.startsWith("image/")))
      return files.length === 2 ? ["compare", "pixeldiff", "batch", "sprite"] : ["batch", "sprite"];
    if (files.every((item) => /\.(?:js|mjs|css|woff2?|map|html|json|wasm)$/i.test(item.name))) return ["bundle"];
    return [];
  }

  if (/\.(woff2?|ttf|otf)$/i.test(file.name)) return ["font", "data"];
  if (file.type.startsWith("image/") && file.type !== "image/svg+xml" && !/\.svg$/i.test(file.name))
    return [
      "compress",
      "resize",
      "crop",
      "convert",
      "batch",
      "responsive",
      "remove",
      "extract",
      "exif",
      "vision",
      "filter",
      "favicon",
      "watermark",
      "pixeldiff",
      "data",
    ];
  if (
    file.type &&
    !/^(?:text\/|image\/svg|application\/(?:json|xml|javascript|yaml|x-yaml|graphql|sql|csv))/.test(file.type) &&
    !/\.(?:js|ts|tsx|jsx|jsonl|ndjson|csv|tsv|txt|xml|json|yaml|yml|html|md|svg|css|sql|gql|graphql)$/i.test(file.name)
  )
    return ["data"];
  return [...textTargets(file.name), "data"];
}
