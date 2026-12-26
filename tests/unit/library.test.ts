import assert from "node:assert/strict";
import test from "node:test";
import { tools, categories, resources, toolById, toolsById, isToolId, latest } from "../../lib/catalog";
import { splitOptions } from "../../lib/catalog/pairings";
import { libraryResults, pageTitle, parseLibraryRoute } from "../../lib/catalog/library";
import { prettyJson, formatCode } from "../../lib/code/format";
import { colorValues, contrast, generateColors, scale } from "../../lib/colors";
import { base64, convertData, units } from "../../lib/converters";
import { cropFor } from "../../lib/images/canvas";
import { convertCase, slug, entities } from "../../lib/text";

test("routes are unique and reference an existing category", () => {
  assert.equal(new Set(tools.map((t) => t.id)).size, tools.length);

  for (const tool of tools) {
    assert.ok(Object.hasOwn(categories, tool.group));
    assert.match(tool.id, /^[a-z0-9]+$/);
  }

  for (const item of resources) assert.equal(new URL(item[2]).protocol, "https:");
});

test("catalog lookups preserve tab order and ignore unknown tool IDs", () => {
  for (const tool of tools) {
    assert.ok(isToolId(tool.id));
    assert.equal(toolById(tool.id), tool);
  }

  assert.equal(isToolId({ id: "json" }), false);
  assert.equal(isToolId("__proto__"), false);

  assert.deepEqual(
    toolsById(["resize", "obsolete", "json"]).map((tool) => tool.id),
    ["resize", "json"],
  );
});

test("split choices put the open tool above suggested tools and favorites", () => {
  const primary = toolById("resize")!;
  const rows = splitOptions(primary, "json", ["agent"], "");
  assert.equal(rows.length, tools.length - 1);
  assert.ok(!rows.some(({ tool }) => tool === primary));

  assert.deepEqual(
    rows.slice(0, 5).map(({ tool }) => tool.id),
    ["json", "compress", "crop", "responsive", "agent"],
  );

  const matches = splitOptions(primary, "json", ["agent"], "  image   crop ");
  assert.ok(matches.some(({ tool }) => tool.id === "crop"));
  assert.ok(matches.every((row) => row.section === "Results" && row.tool.id !== "resize"));
});

test("routes keep a valid return page and fall back to the full library for unknown paths", () => {
  assert.deepEqual(parseLibraryRoute("json/favorites"), { active: toolById("json"), page: "favorites" });
  assert.equal(parseLibraryRoute("json").page, "all");
  assert.equal(parseLibraryRoute("json/unknown").page, "all");
  assert.equal(pageTitle(parseLibraryRoute("recent").page), "Recently used");

  for (const [key, category] of Object.entries(categories)) {
    assert.equal(pageTitle(parseLibraryRoute(key).page), category.name);
  }

  for (const path of ["", "unknown", "constructor", "no-tool/code"]) {
    assert.deepEqual(parseLibraryRoute(path), { active: undefined, page: "all" });
  }
});

const defaults = { sort: 0, query: "", favorites: ["json", "resize"], recent: ["json", "resize", "compress"] };

test("recent tools keep their order and other sections sort without changing the catalog", () => {
  const original = tools.slice();
  const recent = libraryResults({ ...defaults, page: "recent", sort: 1 });

  assert.deepEqual(
    recent.list.map((tool) => tool.id),
    defaults.recent,
  );

  const favorites = libraryResults({ ...defaults, page: "favorites", sort: 1 });

  assert.deepEqual(
    favorites.list.map((tool) => tool.id),
    ["resize", "json"],
  );

  assert.deepEqual(
    libraryResults({ ...defaults, page: "colors" }).list,
    tools.filter((tool) => tool.group === "colors"),
  );

  assert.deepEqual(new Set(libraryResults({ ...defaults, page: "new" }).list.map((tool) => tool.id)), latest);
  assert.deepEqual(libraryResults({ ...defaults, page: "resources" }), { list: [], links: resources });
  assert.deepEqual(tools, original);
});

test("search spans tools and resources, with a fallback for incomplete names", () => {
  const search = (query: string) => libraryResults({ ...defaults, page: "favorites", query });
  const results = search("  JSON   PRETTY ");
  assert.ok(results.list.some((tool) => tool.id === "pretty"));
  assert.ok(results.links.some(([name]) => name === "JSON Formatter"));
  assert.equal(search("prttyprntr").list[0]?.id, "pretty");
  assert.equal(search("Bundlephobia").links[0]?.[0], "Bundlephobia");
  assert.deepEqual(search("no-such-tool-1234"), { list: [], links: [] });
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
