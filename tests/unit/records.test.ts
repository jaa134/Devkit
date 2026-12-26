import assert from "node:assert/strict";
import test from "node:test";
import { fitRatio, tileStyle } from "../../lib/css/geometry";
import { jsonPatch, toJsonLines, fromJsonLines, markdownTable } from "../../lib/code/records";
import { fileTargets, textTargets } from "../../lib/shared/transfer";

test("patches escape JSON pointers, preserve source values, and remove descending indexes", () => {
  const input = { "a/b~c": [0, 1, 2], old: true };

  assert.deepEqual(jsonPatch(input, { "a/b~c": [7], add: null }), [
    { op: "replace", path: "/a~1b~0c/0", value: 7 },
    { op: "remove", path: "/a~1b~0c/2" },
    { op: "remove", path: "/a~1b~0c/1" },
    { op: "remove", path: "/old" },
    { op: "add", path: "/add", value: null },
  ]);

  assert.deepEqual(input["a/b~c"], [0, 1, 2]);
  assert.deepEqual(jsonPatch({ a: 1, b: 2 }, { b: 2, a: 1 }), []);
  assert.deepEqual(jsonPatch([], ["new"]), [{ op: "add", path: "/0", value: "new" }]);
  assert.deepEqual(jsonPatch([2, 3], [3, 2], true), [{ op: "replace", path: "", value: [3, 2] }]);
  assert.deepEqual(jsonPatch({ a: 1 }, 42), [{ op: "replace", path: "", value: 42 }]);
});

test("JSON Lines preserves numeric tokens, nested delimiters and line locations", () => {
  const data = '{"n":9007199254740993,"name":"[a,b]"}\n[1,2,{"s":"a\\"b,c"}]\nnull\n1e+5';
  assert.equal(toJsonLines(fromJsonLines(data + "\r\n")), data);
  assert.equal(toJsonLines("[ ]"), "");
  assert.equal(fromJsonLines(""), "[]");
  assert.throws(() => fromJsonLines("1\n\n3"), /Line 2/);
  assert.throws(() => fromJsonLines("1\ntrue,3"), /Line 2/);
  assert.throws(() => toJsonLines("{}"), /array/);
});

test("Markdown table honors quoted rows, cell separators, tabs and alignment", () => {
  assert.equal(
    markdownTable('a,b\n"x,y","x|y"\n"<b>","a\nb"', ",", "center"),
    "| a | b |\n| :---: | :---: |\n| x,y | x\\|y |\n| &lt;b&gt; | a<br>b |",
  );

  assert.match(markdownTable("a\tb\nx\ty", "", "right"), /\| ---: \| ---: \|/);
  assert.throws(() => markdownTable("a,b\nx", ",", "left"), /Row 2/);
});

test("dimensions reduce to an exact ratio and scale to integer pixels", () => {
  assert.deepEqual(fitRatio(1920, 1080, 960, true), { x: 16, y: 9, width: 960, height: 540 });
  assert.deepEqual(fitRatio(1080, 1920, 401, false), { x: 9, y: 16, width: 226, height: 401 });
  assert.throws(() => fitRatio(0, 12, 20, true), /whole pixel/);
  assert.throws(() => fitRatio(1, 2, 1.2, false), /whole pixel/);
  assert.match(tileStyle("Grid", 16, 2, "black", "white")["background-image"], /90deg/);
  assert.equal(tileStyle("Stripes", 16, 2, "black", "white")["background-size"], "auto");
});

test("compatible files and palettes reach the new tools", () => {
  assert.equal(fileTargets([new File(["{}"], "logs.ndjson", { type: "application/x-ndjson" })])[0], "jsonlines");
  assert.ok(textTargets("items.tsv").includes("tablemd"));
  assert.ok(textTargets("data.json").includes("patch"));
  assert.ok(textTargets("vars.css", "#112233 #334455").includes("matrix"));
  assert.ok(textTargets("vars.css", "#112233 #334455").includes("mixer"));
});
