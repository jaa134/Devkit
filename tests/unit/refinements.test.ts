import test from "node:test";
import assert from "node:assert/strict";
import { fitImage } from "../../lib/images/canvas";
import { fileTargets, textTargets, swatchValues } from "../../lib/shared/transfer";
import { contrast, contrastSuggestion, normalizeHex } from "../../lib/colors";
import { jsonIssue } from "../../lib/code/jsonIssue";
import { languageForFile, detectLanguage } from "../../lib/code/pretty";

test("JSON locations use textarea offsets even on CRLF input", () => {
  const text = '{\r\n  "x": [1,2,]\r\n}';
  const issue = jsonIssue(text);
  assert.equal(issue?.offset, text.replaceAll("\r", "").lastIndexOf(","));
  assert.equal(issue?.line, 2);
  assert.equal(issue?.column, 12);
  assert.match(issue?.message || "", /trailing comma/);
  assert.equal(jsonIssue('{"emoji":"🎨","str":"a\\n\\"b", "num":1.2e+3,"items":[[],{},null,true,false]}'), undefined);
  assert.match(jsonIssue('{"x" false}')?.message || "", /colon/);
  assert.match(jsonIssue('{"x":}')?.message || "", /value/);
  assert.equal(detectLanguage('{"draft":'), "JSON");
  assert.equal(languageForFile("README.YML"), "YAML");
});

test("image quality targets handle unreachable budgets and cancellation", async () => {
  const encode = async (q: number) => new Blob([new Uint8Array(20 + q * 10)]);
  assert.equal((await fitImage(600, encode, () => true))?.quality, 58);
  assert.equal((await fitImage(1, encode, () => true))?.quality, 1);
  assert.equal((await fitImage(5000, encode, () => true))?.quality, 100);
  assert.equal(await fitImage(600, encode, () => false), undefined);

  await assert.rejects(
    fitImage(0, encode, () => true),
    /positive/,
  );
});

test("suggestions pass WCAG after hex rounding or explain an impossible target", () => {
  for (const bg of ["#fff", "#000", "#7654F5", "#888888"]) {
    const suggestion = contrastSuggestion("#888888", bg, 4.5);
    assert.ok(suggestion && contrast(suggestion, bg).aa);
  }

  assert.equal(contrastSuggestion("#888888", "#888888", 7), undefined);
  assert.equal(normalizeHex(" abc "), "#AABBCC");
  assert.equal(normalizeHex("#123xyz"), undefined);
});

test("transfers route compatible data and do not silently drop files", () => {
  const palette = ":root {--color-1:#ABCDEF; --color-2:#772010;}";
  assert.deepEqual(swatchValues(palette), ["#ABCDEF", "#772010"]);
  assert.ok(textTargets("palette.css", palette).includes("gradient"));
  assert.ok(textTargets("my project", '{"a":3}').includes("types"));
  const image = new File([], "source.png", { type: "image/png" });
  const text = new File(["hello"], "text.txt", { type: "text/plain" });
  assert.deepEqual(fileTargets([text, image]), []);
  assert.ok(fileTargets([image, image]).includes("compare"));
  assert.ok(!fileTargets([image, image, image]).includes("compare"));
});
