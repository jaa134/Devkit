import data from "@mdn/browser-compat-data" with { type: "json" };
import { writeFileSync } from "node:fs";

const rows = [];

function walk(obj, prefix) {
  for (const [k, item] of Object.entries(obj)) {
    if (k.startsWith("_")) continue;
    const path = prefix + "." + k;
    const info = item.__compat;

    if (info?.mdn_url) {
      const columns = ["chrome", "firefox", "safari", "safari_ios", "edge"].map((browser) => {
        const entry = info.support[browser];
        const current = [entry].flat().filter((e) => e && !e.version_removed);
        const primary = current.find((e) => !e.flags && !e.prefix && !e.alternative_name) ?? current[0];
        if (!primary) return entry ? "No" : "?";
        const version = primary.version_added;
        const label = version === false ? "No" : version === true ? "Yes" : String(version ?? "?");

        return (
          label +
          (primary.partial_implementation || primary.flags || primary.prefix || primary.alternative_name ? "*" : "")
        );
      });

      rows.push([path, info.mdn_url, ...columns]);
    }

    walk(item, path);
  }
}

for (const section of ["html", "css", "javascript", "api", "svg"]) walk(data[section], section);
writeFileSync("lib/browser/support.json", JSON.stringify({ version: data.__meta.version, rows }) + "\n");
