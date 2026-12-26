import Papa from "papaparse";
import { prettyJson } from "./format";

type Operation = { op: "remove"; path: string } | { op: "add" | "replace"; path: string; value: unknown };

export function jsonPatch(original: unknown, modified: unknown, replaceArrays = false) {
  const changes: Operation[] = [];

  function walk(a: unknown, b: unknown, path: string) {
    if (a === b) return;

    if (Array.isArray(a) && Array.isArray(b)) {
      if (replaceArrays) {
        const start = changes.length;
        compareItems(a, b, path);

        if (changes.length > start) {
          changes.length = start;
          changes.push({ op: "replace", path, value: b });
        }
      } else compareItems(a, b, path);
      return;
    }

    if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
      const left = a as Record<string, unknown>,
        right = b as Record<string, unknown>;

      for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
        const child = path + "/" + key.replaceAll("~", "~0").replaceAll("/", "~1");
        if (!Object.hasOwn(right, key)) changes.push({ op: "remove", path: child });
        else if (!Object.hasOwn(left, key)) changes.push({ op: "add", path: child, value: right[key] });
        else walk(left[key], right[key], child);
      }
    } else changes.push({ op: "replace", path, value: b });
  }

  function compareItems(a: unknown[], b: unknown[], path: string) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) walk(a[i], b[i], path + "/" + i);
    for (let i = a.length - 1; i >= b.length; i--) changes.push({ op: "remove", path: path + "/" + i });
    for (let i = a.length; i < b.length; i++) changes.push({ op: "add", path: path + "/" + i, value: b[i] });
  }

  walk(original, modified, "");
  return changes;
}

// Split only at top-level commas, retaining the source spelling of large numbers.
export function toJsonLines(input: string) {
  if (!Array.isArray(JSON.parse(input))) throw Error("Expected a JSON array.");
  const items = prettyJson(input, 0).slice(1, -1);
  if (!items) return "";

  let start = 0,
    depth = 0;

  const lines: string[] = [];

  for (const token of items.matchAll(/"(?:[^"\\]|\\.)*"|[[\]{},]/g)) {
    const c = token[0];
    if (c === "[" || c === "{") depth++;
    if (c === "]" || c === "}") depth--;

    if (c === "," && !depth) {
      lines.push(items.slice(start, token.index));
      start = token.index + 1;
    }
  }

  return [...lines, items.slice(start)].join("\n");
}

export function fromJsonLines(input: string, spaces = 2) {
  const lines = input.split(/\r?\n/);
  if (lines.at(-1) === "") lines.pop();

  for (const [index, line] of lines.entries()) {
    try {
      JSON.parse(line);
    } catch {
      throw Error("Line " + (index + 1) + " must contain one valid JSON value.");
    }
  }

  return prettyJson("[" + lines.join(",") + "]", spaces);
}

export function markdownTable(input: string, delimiter: string, alignment: "left" | "center" | "right") {
  const result = Papa.parse<string[]>(input, { delimiter, skipEmptyLines: true });
  const error = result.errors.find((e) => e.code !== "UndetectableDelimiter");
  if (error) throw Error(error.message);
  const [header, ...rows] = result.data;
  if (!header?.length) throw Error("Enter a header row.");
  const short = rows.findIndex((r) => r.length !== header.length);
  if (short !== -1) throw Error("Row " + (short + 2) + " needs " + header.length + " cells to match the header.");

  const escape = (s: string) =>
    s
      .trim()
      .replaceAll("\\", "\\\\")
      .replaceAll("|", "\\|")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replace(/\r\n?|\n/g, "<br>");

  const separator = { left: ":---", right: "---:", center: ":---:" }[alignment];

  return [header.map(escape), header.map(() => separator), ...rows.map((r) => r.map(escape))]
    .map((row) => "| " + row.join(" | ") + " |")
    .join("\n");
}
