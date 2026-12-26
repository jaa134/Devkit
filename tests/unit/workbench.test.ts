import assert from "node:assert/strict";
import test from "node:test";
import { compareLines } from "../../lib/code/compare";
import { sortedJsonForDiff } from "../../lib/code/format";
import { compareLocales, toZod } from "../../lib/code/data";
import { specificity, variables } from "../../lib/code/inspect";
import { batchName } from "../../lib/images/media";
import { cover } from "../../lib/images/canvas";
import { fileTargets } from "../../lib/shared/transfer";

test("diff aligns replacements with inline edits and preserves source line numbers", () => {
  const flags = { spaces: false, casing: false, blank: false };
  const result = compareLines("a\nblue\nfixed\none\ntwo\n", "a\nblues\nfixed\none\n", flags);
  assert.deepEqual(result.counts, { added: 0, removed: 1, modified: 1 });
  assert.equal(result.total, 2);
  assert.equal(result.rows[1]?.right?.parts?.find((p) => p.highlight)?.text, "s");
  const quiet = compareLines("\n Aa \nbb\n", "aa\nb B", { spaces: true, casing: true, blank: true });
  assert.equal(quiet.total, 0);
  assert.equal(quiet.rows[1]?.left?.num, 3);
});

test("JSON comparison uses paths and IDs without losing large numbers or changing normal arrays", () => {
  const opts = { ignore: ["updatedAt", "list.*.temp"], matchBy: "key" };

  const a = sortedJsonForDiff(
    '{"list":[{"key":9007199254740993,"temp":0},{"key":9007199254740992,"temp":1}],"updatedAt":1}',
    opts,
  );

  const b = sortedJsonForDiff('{"list":[{"key":9007199254740992},{"key":9007199254740993}]}', opts);
  assert.equal(a, b);
  assert.throws(() => sortedJsonForDiff('[{"key":1},{"key":1}]', opts), /unique/);
  assert.throws(() => sortedJsonForDiff('[{"key":"x"},{"unknown":1}]', opts), /unique/);
  assert.notEqual(sortedJsonForDiff("[1,2]", opts), sortedJsonForDiff("[2,1]", opts));

  assert.equal(
    compareLines("[\n  1\n]", "[\n  1,\n  2\n]", { json: true, casing: false, blank: false, spaces: false }).counts
      .modified,
    0,
  );
});

test("Zod groups array object fields, escapes keys and marks missing values optional", () => {
  const schema = toZod([{ label: "a", extra: 4 }, { label: null }], "Items");
  assert.match(schema, /z\.union\(\[z.string\(\), z.null\(\)\]\)/);
  assert.match(schema, /"extra": z.number\(\).optional\(\)/);
  assert.match(toZod(JSON.parse('{"__proto__":1,"name\\"\\n":true}'), "Data"), /\["__proto__"\]/);
  assert.throws(() => toZod({}, "123"));
});

test("locale check distinguishes missing, empty, extra, and mismatched placeholders", () => {
  const { issues } = compareLocales(
    { nav: { save: "Save", title: "Hello {{user}}", cancel: "Cancel" } },
    { nav: { save: "", title: "Hello {name}", add: "Add" } },
  );

  assert.deepEqual(
    issues.map((i) => i.split(" · ")[0]),
    ["Empty", "Placeholders", "Missing", "Extra"],
  );
});

test("CSS inspectors account for :where, :is, nested fallbacks and duplicate definitions", () => {
  const entries = specificity(":where(#id) a\n.box:hover\n:is(div, #id) + input");
  assert.deepEqual(entries[0]?.score, { a: 1, b: 0, c: 1 });
  assert.deepEqual(entries.at(-1)?.score, { a: 0, b: 0, c: 1 });
  const props = variables(":root{--a:1;--a:2;--b:red;color:var(--missing,var(--a));border:var(--x)}");

  assert.deepEqual(
    props.map((p) => p.status),
    ["Duplicate", "Unused", "Fallback only", "Missing"],
  );
});

test("two-file routes, social cropping and batch naming preserve original inputs", () => {
  const a = new File(["{}"], "a.json");
  assert.deepEqual(fileTargets([a, a]), ["diff", "i18n", "schema", "patch"]);
  assert.deepEqual(cover(1200, 600, 500, 500), { x: 300, y: 0, width: 600, height: 600 });
  assert.equal(batchName("hero-{nnn}-{name}", new File([], "A B.png"), 4), "hero-005-A-B");
});
