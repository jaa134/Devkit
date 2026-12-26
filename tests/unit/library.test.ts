import assert from "node:assert/strict";
import test from "node:test";
import { tools, categories, resources } from "../../lib/catalog";
import { prettyJson, formatCode } from "../../lib/code";
import { colorValues, contrast, generateColors, scale } from "../../lib/color";
import { base64, convertData, units } from "../../lib/convert";
import { cropFor } from "../../lib/images";
import { convertCase, slug, entities } from "../../lib/text";

test("routes are unique and reference an existing category", () => {
  assert.equal(new Set(tools.map((t) => t.id)).size, tools.length);

  for (const tool of tools) {
    assert.ok(Object.hasOwn(categories, tool.group));
    assert.match(tool.id, /^[a-z0-9]+$/);
  }

  for (const item of resources) assert.equal(new URL(item[2]).protocol, "https:");
});

test("JSON preserves strings, escapes, large integers and empty objects", () => {
  const input = '{"id":95555555555555555555555,"s":"test: \\"[a,b]\\"","list":[null,true,1.23e+6,{}]}';
  const pretty = prettyJson(input, 2);
  assert.match(pretty, /\n {2}"id": 95555555555555555555555/);
  assert.deepEqual(JSON.parse(input), JSON.parse(pretty));
  assert.equal(prettyJson(pretty, 0), input);
  assert.throws(() => prettyJson("{oops}", 2));
});

test("formatter loads the right parser for each language", async () => {
  for (const [name, input, expected] of [
    ["babel", "const x=1", "const x = 1;"],
    ["typescript", "type T=string", "type T = string;"],
    ["html", "<h1>Hello</h1>", "<h1>Hello</h1>"],
    ["css", "p{color:red}", "color: red;"],
  ] as const) {
    assert.ok((await formatCode(input, name, 2)).includes(expected));
  }
});

test("contrast thresholds and swatch generation", () => {
  assert.deepEqual(contrast("#fff", "#000"), { ratio: 21, aa: true, aaa: true, large: true });
  assert.equal(contrast("#777", "#fff").aa, false);
  assert.equal(contrast("#777", "#fff").large, true);
  assert.equal(colorValues("rgb(255 0 0)")?.HEX, "#FF0000");
  assert.equal(colorValues("unknown"), null);
  assert.equal(generateColors(40, 120, 6).length, 6);
  assert.equal(scale("#cc5500")[5], "#CC5500");
});

test("aspect-ratio crop is centered and stays inside a portrait image", () => {
  const { width, height, x, y } = cropFor(1000, 2000, 16 / 9);
  assert.equal(width, 800);
  assert.equal(height, 450);
  assert.equal(x, 100);
  assert.equal(y, 775);
});

test("text, HTML entities and UTF-8 encoding round-trip", () => {
  const text = 'a & <b> "Étude" 🎨';
  assert.equal(base64(base64(text, false), true), text);
  assert.equal(entities(entities(text, false), true), text);
  assert.equal(slug("An Étude in Blue!"), "an-etude-in-blue");
  assert.equal(convertCase("URLValue id", "snake_case"), "url_value_id");
  assert.deepEqual(units(24, "px", 16, 12), ["24px", "1.5rem", "2em", "18pt"]);
});

test("structured formats preserve quotes and distinct fields and reject lossy nested CSV", () => {
  const data = '[{"name":"A, B","value":"1"},{"name":"C","value":"2"}]';
  const csv = convertData(data, "JSON", "CSV");
  const tsv = convertData(csv, "CSV", "TSV");
  const yaml = convertData(tsv, "TSV", "YAML");
  assert.deepEqual(JSON.parse(convertData(yaml, "YAML", "JSON")), JSON.parse(data));
  assert.throws(() => convertData('[{"a":{"nested":true}}]', "JSON", "CSV"), /flat objects/);
  assert.equal(convertData('[{"a":1},{"b":2}]', "JSON", "CSV").split("\r\n")[0], "a,b");
});
