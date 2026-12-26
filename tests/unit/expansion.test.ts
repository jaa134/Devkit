import assert from "node:assert/strict";
import test from "node:test";
import { detectLanguage, languages, samples, generateTypes, prettify } from "../../lib/code/pretty";
import { tokenOutput, typeScale } from "../../lib/css/design";
import { transformPixels, widths } from "../../lib/images/media";
import { parseAgent } from "../../lib/browser/agent";
import { sitemap } from "../../lib/seo";
import { mockRows } from "../../lib/code/markup";

for (const lang of languages) {
  test(lang + " detection, pretty printing, and compact output", async () => {
    assert.equal(detectLanguage(samples[lang]), lang);
    const expanded = await prettify(samples[lang], lang, 2, false);
    const compact = await prettify(expanded, lang, 2, true);
    assert.ok(compact.length > 0);
    assert.ok(compact.length < expanded.length);
    assert.ok(await prettify(compact, lang, 2, false));
  });
}

test("Type inference merges arrays and marks missing fields optional", () => {
  const root = generateTypes(
    [
      { id: 1, a: false },
      { id: "x", "hyphen-key": { label: "hello" } },
    ],
    "Response",
  );

  assert.match(root, /id: number \| string;/);
  assert.match(root, /a\?: boolean;/);
  assert.match(root, /"hyphen-key"\?: ResponseItemHyphenkey;/);
  assert.match(root, /export type Response = Array<ResponseItem>/);
});

test("responsive widths deduplicate, cap at the original size, and reject invalid sizes", () => {
  assert.deepEqual(widths("640,320,320,2000", 850), [320, 640, 850]);
  assert.throws(() => widths("-5", 850));
});

test("color removal and vision filters preserve unrelated pixel and alpha channels", () => {
  const pixels = new Uint8ClampedArray([255, 255, 248, 255, 90, 50, 80, 120]);
  transformPixels(pixels, "#ffffff", 8);
  assert.deepEqual([...pixels], [255, 255, 248, 0, 90, 50, 80, 120]);
  transformPixels(pixels, "#000000", 0, [1, 0, 0, 0, 1, 0, 0, 0, 1]);
  assert.deepEqual([...pixels], [255, 255, 248, 0, 90, 50, 80, 120]);
});

test("token output catches duplicate names and preserves values", () => {
  const values = [{ key: "color-primary", value: "#ddd" }];
  assert.match(tokenOutput(values, "Tailwind v4"), /@theme \{\n {2}--color-primary: #ddd;/);
  assert.deepEqual(JSON.parse(tokenOutput(values, "JSON")), { "color-primary": "#ddd" });
  assert.throws(() => tokenOutput([...values, ...values], "CSS"));
  assert.equal(typeScale(16, 1.2)[2]?.rem, 1);
});

test("sitemap validates origins and escapes query parameters", () => {
  assert.match(sitemap("https://example.org/?a=1&b=2"), /a=1&amp;b=2/);
  assert.throws(() => sitemap("https://example.org\nhttps://example.com"));
  assert.equal(parseAgent("Mozilla/5.0 (Macintosh) Chrome/90.0.1").Browser, "Chrome");

  assert.deepEqual(mockRows('{"n":"id","role":["guest"]}', 2), [
    { n: 1, role: "guest" },
    { n: 2, role: "guest" },
  ]);
});

test("compact HTML preserves inline word spacing and preformatted content", async () => {
  const markup = "<p><span>One</span> <span>two</span></p><pre>a  b</pre>";
  assert.equal(await prettify(markup, "HTML", 2, true), markup);
});
