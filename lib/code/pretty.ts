import { formatCode, prettyJson } from "./format";

export const languages = ["JSON", "XML", "HTML", "CSS", "JavaScript", "TypeScript", "SQL", "YAML", "GraphQL"] as const;
export type Language = (typeof languages)[number];
export type Dialect = "sql" | "postgresql" | "mysql" | "sqlite" | "tsql" | "bigquery";

export const samples: Record<Language, string> = {
  JSON: '{"project":"Devkit","build":{"target":"web","local":true},"colors":["#9885ff","#75cfbf"]}',
  XML: '<?xml version="1.0"?><library><tool name="Pretty Printer"><language>XML</language></tool></library>',
  HTML: "<main><h1>Devkit</h1><section><p>Frontend utilities</p></section></main>",
  CSS: ".card{background:#16171b;padding:16px;border:1px solid #313237}",
  JavaScript: 'const tools=["resize","crop"];function search(q){return tools.filter(name=>name.includes(q))}',
  TypeScript: "interface Tool{id:string;active:boolean} const tools:Tool[]=[];",
  SQL: "select tools.name, count(*) as uses from tools join history on tools.id=history.tool_id where tools.active=true group by tools.name order by uses desc;",
  YAML: "project: Devkit\ntools: [crop, resize, compress]\nsettings: {local: true}",
  GraphQL: "query ToolList($id: ID!) {tool(id:$id){id name category{title}}}",
};

export const suffix: Record<Language, string> = {
  JSON: "json",
  XML: "xml",
  HTML: "html",
  CSS: "css",
  JavaScript: "js",
  TypeScript: "ts",
  SQL: "sql",
  YAML: "yaml",
  GraphQL: "graphql",
};

export function languageForFile(name: string) {
  const ext = name.toLowerCase().split(".").pop();
  if (ext === "gql") return "GraphQL";
  if (ext === "yml") return "YAML";
  if (ext === "jsx") return "JavaScript";
  return languages.find((lang) => suffix[lang] === ext) ?? "Auto";
}

export function detectLanguage(source: string): Language {
  const text = source.trim();

  try {
    JSON.parse(text);
    return "JSON";
  } catch {
    // Keep incomplete JSON in the JSON editor while a property is being typed.
    if (/^\{\s*(?:"|$)|^\[\s*(?:\{|\[|"|$)/.test(text)) return "JSON";
  }

  if (
    /^<(?:!doctype html|html|head|body|div|main|article|section|span|form|p|input|ul|h[1-6]|button|style|script|a|table|nav|header|footer|img|link)\b/i.test(
      text,
    )
  )
    return "HTML";
  if (text.startsWith("<")) return "XML";
  if (/^(?:--.*\n\s*)*(?:select|insert|update|delete|create|alter|drop|with|explain|truncate|merge)\b/i.test(text))
    return "SQL";
  if (
    /^(?:query|mutation|fragment|subscription|schema|scalar|extend)\b|^type\s+\w+\s*\{|^\{\s*\w+\s*(?:\(|\{|[a-zA-Z_])/.test(
      text,
    )
  )
    return "GraphQL";
  if (
    /^(?:export\s+)?(?:interface|enum|type|namespace|declare)\s|(?:const|let|var)\s+\w+\s*:|\w+\s*:\s*(?:string|number|boolean|unknown|void)\b/.test(
      text,
    )
  )
    return "TypeScript";
  if (/^(?:---\s|-\s+|[\w.-]+:\s|#[^\n]+\n[\w.-]+:)/.test(text)) return "YAML";
  if (/^@(?:media|supports|keyframes|import|font-face)|^[^;{}=()]+\{\s*[-\w]+\s*:/.test(text)) return "CSS";
  return "JavaScript";
}

export async function prettify(
  text: string,
  lang: Language,
  spaces: number,
  compact: boolean,
  dialect: Dialect = "sql",
): Promise<string> {
  if (!text.trim()) return "";
  if (lang === "JSON") return prettyJson(text, compact ? 0 : spaces);

  if (lang === "XML") {
    const { default: xml } = await import("xml-formatter");

    return xml(text, {
      indentation: compact ? "" : " ".repeat(spaces),
      collapseContent: true,
      lineSeparator: compact ? "" : "\n",
      strictMode: true,
    });
  }

  if (lang === "SQL") {
    const { format } = await import("sql-formatter");
    const sql = format(text, { language: dialect, tabWidth: spaces, keywordCase: "upper" });
    if (!compact) return sql;

    // Retain quotes and the newline that ends a line comment.
    return sql
      .replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|`[^`]*`|--[^\n]*\n|\/\*[\s\S]*?\*\/|\s+/g, (s) => (s.trim() ? s : " "))
      .trim();
  }

  if (lang === "YAML") {
    const { loadAll, dump } = await import("js-yaml");

    return loadAll(text, { maxAliases: 0 })
      .map((item) => dump(item, { indent: spaces, flowLevel: compact ? 0 : -1, lineWidth: -1 }).trimEnd())
      .join("\n---\n");
  }

  if (lang === "GraphQL") {
    if (compact) {
      const { stripIgnoredCharacters, parse } = await import("graphql");
      parse(text);
      return stripIgnoredCharacters(text);
    }

    const { format } = await import("prettier/standalone");
    return format(text, { parser: "graphql", tabWidth: spaces, plugins: [await import("prettier/plugins/graphql")] });
  }

  if (!compact) return formatCode(text, lang === "JavaScript" ? "babel" : lang.toLowerCase(), spaces);
  if (lang === "CSS") return (await import("csso")).minify(text).css;

  if (lang === "HTML") {
    return text
      .replace(/<(pre|script|style|textarea)\b[^>]*>[\s\S]*?<\/\1>|<!--[\s\S]*?-->|>\s+(?=<)/gi, (s) =>
        s.startsWith("<!--") ? "" : s.startsWith(">") ? "> " : s,
      )
      .trim();
  }

  const [{ parse }, { generate }] = await Promise.all([import("@babel/parser"), import("@babel/generator")]);

  return generate(
    parse(text, { sourceType: "unambiguous", plugins: lang === "JavaScript" ? ["jsx"] : ["typescript"] }),
    { compact: true, comments: false, minified: true },
  ).code;
}

export async function highlight(source: string, lang: Language) {
  const { default: hl } = await import("highlight.js/lib/core");
  const name = lang === "HTML" ? "xml" : lang.toLowerCase();

  if (!hl.getLanguage(name)) {
    const loaders = {
      xml: () => import("highlight.js/lib/languages/xml"),
      css: () => import("highlight.js/lib/languages/css"),
      javascript: () => import("highlight.js/lib/languages/javascript"),
      typescript: () => import("highlight.js/lib/languages/typescript"),
      yaml: () => import("highlight.js/lib/languages/yaml"),
      sql: () => import("highlight.js/lib/languages/sql"),
      graphql: () => import("highlight.js/lib/languages/graphql"),
      json: () => import("highlight.js/lib/languages/json"),
    };

    hl.registerLanguage(name, (await loaders[name as keyof typeof loaders]()).default);
  }

  return hl.highlight(source, { language: name, ignoreIllegals: true }).value;
}

export function generateTypes(value: unknown, name: string) {
  if (!/^[A-Za-z_$][\w$]*$/.test(name)) throw Error("Use a valid TypeScript type name.");
  const declarations: string[] = [];
  const used = new Set<string>();

  function infer(values: unknown[], hint: string): string {
    const primitives = new Set<string>();
    const records: Record<string, unknown>[] = [];
    const children: unknown[] = [];
    let hasArray = false;

    for (const v of values) {
      if (v === null) primitives.add("null");
      else if (Array.isArray(v)) {
        hasArray = true;
        for (const child of v) children.push(child);
      } else if (typeof v === "object") records.push(v as Record<string, unknown>);
      else primitives.add(typeof v);
    }

    if (hasArray) primitives.add("Array<" + infer(children, hint + "Item") + ">");

    if (records.length) {
      let type = hint;
      let n = 1;
      while (used.has(type)) type = hint + ++n;
      used.add(type);

      const props = [...new Set(records.flatMap((r) => Object.keys(r)))].map((key) => {
        const present = records.filter((r) => Object.hasOwn(r, key));
        const label = /^[a-z_$][\w$]*$/i.test(key) ? key : JSON.stringify(key);

        return (
          "  " +
          label +
          (present.length < records.length ? "?" : "") +
          ": " +
          infer(
            present.map((r) => r[key]),
            type + key.slice(0, 1).toUpperCase().replace(/\W/g, "") + key.slice(1).replace(/\W/g, ""),
          ) +
          ";"
        );
      });

      declarations.unshift("export interface " + type + " {\n" + props.join("\n") + "\n}");
      primitives.add(type);
    }

    return [...primitives].join(" | ") || "unknown";
  }

  const root = infer([value], name);
  if (root !== name) declarations.unshift("export type " + name + " = " + root + ";");
  return declarations.join("\n\n");
}
