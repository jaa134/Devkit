import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { categoryKeys, tools } from "../../lib/catalog";

test("every tool has a unique root component in its own catalog category", () => {
  const root = new URL("../../app/tools/", import.meta.url);
  // Read the lazy imports without starting Nuxt or executing browser-only components.
  const source = readFileSync(new URL("index.ts", root), "utf8");
  const imports = source.matchAll(/(\w+):\s*defineAsyncComponent\(\s*\(\)\s*=>\s*import\("\.\/([^"]+\.vue)"\)/g);
  const views = new Map(Array.from(imports, ([, id, file]) => [id, file]));

  const files = new Set<string>();

  for (const category of categoryKeys) {
    for (const file of readdirSync(new URL(category + "/", root))) {
      if (file.endsWith(".vue")) files.add(category + "/" + file);
    }
  }

  assert.equal(views.size, tools.length);

  for (const { id, group } of tools) {
    const path = views.get(id);
    assert.ok(path, "Missing view for " + id);
    assert.equal(path.split("/")[0], group, id + " belongs under " + group);
    assert.ok(files.delete(path), "Missing or reused root component for " + id + " at " + path);
  }

  assert.deepEqual([...files], [], "Unregistered root components");
});
