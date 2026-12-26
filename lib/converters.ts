import { load, dump } from "js-yaml";
import Papa from "papaparse";

export const formats = ["JSON", "CSV", "TSV", "YAML"] as const;
export type DataFormat = (typeof formats)[number];

export function convertData(text: string, from: DataFormat, to: DataFormat) {
  let data: unknown;

  if (from === "JSON") data = JSON.parse(text);
  else if (from === "YAML") data = load(text, { maxAliases: 0 });
  else {
    const parsed = Papa.parse(text, { header: true, delimiter: from === "CSV" ? "," : "\t", skipEmptyLines: true });
    if (parsed.errors.length) throw Error(parsed.errors[0]?.message);
    data = parsed.data;
  }

  if (to === "JSON") return JSON.stringify(data, null, 2) ?? "";
  if (to === "YAML") return dump(data);
  if (!Array.isArray(data)) data = [data];
  const rows = data as unknown[];
  if (!rows.length) return "";
  if (
    rows.some(
      (row) =>
        !row ||
        typeof row !== "object" ||
        Array.isArray(row) ||
        Object.values(row).some((v) => v !== null && typeof v === "object"),
    )
  )
    throw Error("CSV and TSV need flat objects. Convert nested records to JSON or YAML.");
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row as object)))];
  return Papa.unparse(rows, { columns, delimiter: to === "CSV" ? "," : "\t", escapeFormulae: true });
}

export function base64(input: string, decode: boolean) {
  if (decode) {
    const bytes = Uint8Array.from(atob(input), (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  }

  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

export function units(value: number, from: string, root: number, context: number) {
  const factors: Record<string, number> = { px: 1, rem: root, em: context, pt: 4 / 3 };
  if (!(root > 0 && context > 0 && Number.isFinite(value))) throw Error("Enter a number and positive font sizes.");
  const pixels = value * factors[from]!;
  return Object.entries(factors).map(([name, factor]) => Number((pixels / factor).toFixed(6)) + name);
}
