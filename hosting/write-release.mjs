import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";

// Builds from a source archive may have no Git checkout. CI supplies the exact revision.
const commit =
  process.env.GITHUB_SHA ||
  spawnSync("git", ["rev-parse", "--verify", "HEAD"], { encoding: "utf8" }).stdout?.trim() ||
  "local";

const release = { commit, builtAt: new Date().toISOString() };
writeFileSync(".output/public/release.json", JSON.stringify(release) + "\n");

const root = ".output/public/";
const buildId = JSON.parse(readFileSync(root + "_nuxt/builds/latest.json", "utf8")).id;

const urls = readdirSync(root, { recursive: true })
  .filter((path) => !["sw.js", "200.html", "404.html", "release.json"].includes(path) && statSync(root + path).isFile())
  .map((path) => (path === "index.html" ? "/" : "/" + path.replaceAll("\\", "/")));

const worker = readFileSync("hosting/offline.js", "utf8");

writeFileSync(
  root + "sw.js",
  "const buildId=" + JSON.stringify(buildId) + ",urls=" + JSON.stringify(urls) + ";\n" + worker,
);
