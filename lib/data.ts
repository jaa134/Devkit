type RecordValue = Record<string, unknown>;
const record = (v: unknown): v is RecordValue => v !== null && typeof v === "object" && !Array.isArray(v);

export function toZod(value: unknown, name: string) {
  if (!/^[A-Z][\w$]*$/.test(name)) throw Error("Use a type name starting with a capital letter.");

  function infer(values: unknown[], pad: string): string {
    const objects = values.filter(record);
    const arrays = values.filter(Array.isArray);
    const types = new Set<string>();

    for (const v of values) {
      if (v === null) types.add("z.null()");
      else if (typeof v !== "object") types.add("z." + typeof v + "()");
    }

    if (arrays.length) types.add("z.array(" + infer(arrays.flat(), pad) + ")");

    if (objects.length) {
      const keys = new Set(objects.flatMap((o) => Object.keys(o)));

      const fields = [...keys].map((key) => {
        const present = objects.filter((o) => Object.hasOwn(o, key)).map((o) => o[key]);
        const label = key === "__proto__" ? '["__proto__"]' : JSON.stringify(key);

        return (
          pad +
          "  " +
          label +
          ": " +
          infer(present, pad + "  ") +
          (present.length < objects.length ? ".optional()" : "") +
          ","
        );
      });

      types.add(fields.length ? "z.object({\n" + fields.join("\n") + "\n" + pad + "})" : "z.object({})");
    }

    if (!types.size) return "z.unknown()";
    return types.size === 1 ? [...types][0]! : "z.union([" + [...types].join(", ") + "])";
  }

  return (
    'import { z } from "zod";\n\nexport const ' +
    name +
    "Schema = " +
    infer([value], "") +
    ";\n\nexport type " +
    name +
    " = z.infer<typeof " +
    name +
    "Schema>;"
  );
}

export function compareLocales(base: unknown, translation: unknown) {
  function collect(value: unknown) {
    if (!record(value)) throw Error("Each locale must be a JSON object.");
    const map = new Map<string, unknown>();

    function visit(v: unknown, path: string) {
      if (v !== null && typeof v === "object" && Object.keys(v).length) {
        for (const [k, child] of Object.entries(v)) {
          const key = k.replaceAll("\\", "\\\\").replaceAll(".", "\\.");
          visit(child, path ? path + "." + key : key);
        }
      } else if (path) map.set(path, v);
    }

    visit(value, "");
    return map;
  }

  const a = collect(base),
    b = collect(translation);

  const slots = (v: string) =>
    [...v.matchAll(/\{+\s*([\w.-]+)\s*[,}]|%(?:\d+\$)?[sdif]/g)]
      .map((m) => m[1] || m[0])
      .sort()
      .join(", ");

  const kind = (v: unknown) => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v);
  const issues: string[] = [];

  for (const [key, value] of a) {
    const other = b.get(key);

    if (!b.has(key)) issues.push("Missing · " + key);
    else if (kind(value) !== kind(other)) issues.push("Different type · " + key);
    else if (typeof value === "string" && typeof other === "string") {
      if (value.trim() && !other.trim()) issues.push("Empty · " + key);
      else if (slots(value) !== slots(other))
        issues.push("Placeholders · " + key + " (" + (slots(value) || "none") + " → " + (slots(other) || "none") + ")");
    }
  }

  for (const key of b.keys()) if (!a.has(key)) issues.push("Extra · " + key);
  return { count: a.size, issues };
}
