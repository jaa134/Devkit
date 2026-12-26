import { diffArrays, diffChars } from "diff";

interface Line {
  num: number;
  text: string;
  compare: string;
  parts?: { text: string; highlight: boolean }[];
}
interface Row {
  left?: Line;
  right?: Line;
  change: number;
}
export type DiffOptions = { spaces: boolean; blank: boolean; casing: boolean; json?: boolean };

function lines(text: string, options: DiffOptions) {
  const result: Line[] = [];
  let num = 0;

  for (const raw of text.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
    const line = raw.replace(/\r?\n$/, "");
    num++;
    if (options.blank && !line.trim()) continue;
    let compare = options.spaces ? line.replace(/\s+/g, "") : line;
    if (options.json) compare = compare.replace(/,$/, "");
    if (options.casing) compare = compare.toLowerCase();
    if (!options.blank && raw.endsWith("\n")) compare += "\n";
    result.push({ text: line, num, compare });
  }

  return result;
}

export function compareLines(original: string, modified: string, options: DiffOptions) {
  const left = lines(original, options),
    right = lines(modified, options);

  const blocks = diffArrays(left, right, { comparator: (a, b) => a.compare === b.compare, timeout: 500 });
  if (!blocks) throw Error("Comparison took too long. Try shorter snippets.");
  const rows: Row[] = [];
  const counts = { added: 0, removed: 0, modified: 0 };

  let x = 0,
    y = 0,
    change = 0;

  const deadline = Date.now() + 500;

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]!;

    if (!block.added && !block.removed) {
      for (let n = 0; n < block.count; n++) rows.push({ left: left[x++], right: right[y++], change: 0 });
      continue;
    }

    change++;
    const removed = block.removed ? block.count : 0;
    const added = block.added ? block.count : blocks[i + 1]?.added ? blocks[++i]!.count : 0;

    for (let n = 0; n < Math.max(removed, added); n++) {
      const a = n < removed ? left[x++] : undefined,
        b = n < added ? right[y++] : undefined;

      if (a && b) {
        counts.modified++;

        if (Date.now() < deadline && a.text.length + b.text.length < 20000) {
          const pieces = diffChars(a.text, b.text, { timeout: 20 });
          a.parts = pieces?.filter((p) => !p.added).map((p) => ({ text: p.value, highlight: !!p.removed }));
          b.parts = pieces?.filter((p) => !p.removed).map((p) => ({ text: p.value, highlight: !!p.added }));
        }
      } else if (a) counts.removed++;
      else counts.added++;
      rows.push({ left: a, right: b, change });
    }
  }

  return { rows, counts, total: change };
}
