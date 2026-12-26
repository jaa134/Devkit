import { categories, tools, type Tool, type ToolId } from "./index";

const pairings: Partial<Record<ToolId, ToolId[]>> = {
  patch: ["diff", "json", "schema"],
  jsonlines: ["tree", "file", "json"],
  tablemd: ["csv", "markdown", "file"],
  matrix: ["palette", "contrast", "mixer"],
  mixer: ["picker", "matrix", "gradient"],
  ratio: ["resize", "crop", "responsive"],
  transform: ["animation", "bezier", "shadow"],
  pattern: ["gradient", "picker", "glass"],
  intl: ["i18n", "time", "json"],
  schema: ["json", "tree", "jsonpath"],
  jsonpath: ["tree", "json", "zod"],
  zod: ["types", "schema", "mock"],
  i18n: ["diff", "tree", "json"],
  diff: ["json", "pretty", "patch", "i18n"],
  csv: ["file", "tablemd", "json"],
  icons: ["svg", "component", "optimize"],
  variables: ["tokens", "contrast", "specificity"],
  audit: ["html", "headings", "aria"],
  pretty: ["tree", "types", "diff"],
  json: ["types", "tree", "file"],
  tree: ["pretty", "types", "json"],
  types: ["json", "mock", "pretty"],
  mock: ["types", "json", "file"],
  file: ["json", "pretty", "tree"],
  picker: ["gradient", "contrast", "palette"],
  palette: ["gradient", "contrast", "matrix", "tokens"],
  gradient: ["picker", "palette", "contrast"],
  contrast: ["picker", "palette", "vision"],
  svg: ["optimize", "component", "picker"],
  optimize: ["svg", "component", "convert"],
  compress: ["resize", "crop", "convert"],
  resize: ["compress", "crop", "responsive"],
  crop: ["resize", "compress", "extract"],
  markdown: ["html", "headings", "count"],
  html: ["viewport", "headings", "jsx"],
  viewport: ["html", "headings", "support"],
  tokens: ["palette", "scale", "button"],
};

function searchScore(tool: Tool, words: string[]) {
  const title = tool.title.toLowerCase();
  const content = [title, tool.keywords, tool.description, categories[tool.group].name].join(" ").toLowerCase();
  let score = 0;

  for (const word of words) {
    if (title.startsWith(word)) continue;
    if (title.includes(word)) score += 1;
    else if (content.includes(word)) score += 2;
    else return Infinity;
  }

  return score;
}

export function splitOptions(primary: Tool, partner: string, favorites: readonly string[], query: string) {
  const { id, group } = primary;

  const preferred =
    pairings[id] ??
    tools
      .filter((t) => t.group === group && t.id !== id)
      .slice(0, 3)
      .map((t) => t.id);

  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);

  return tools
    .filter((t) => t.id !== id)
    .map((tool) => {
      const favorite = favorites.includes(tool.id);
      const item = { tool, favorite };
      if (words.length) return { ...item, section: "Results", score: searchScore(tool, words) };
      if (tool.id === partner) return { ...item, section: "Open now", score: -1 };
      const rank = preferred.indexOf(tool.id);
      if (rank >= 0) return { ...item, section: "Suggested", score: rank };
      if (favorite) return { ...item, section: "Favorites", score: preferred.length };
      return { ...item, section: "All tools", score: preferred.length + 1 };
    })
    .filter((row) => Number.isFinite(row.score))
    .sort((a, b) => a.score - b.score || a.tool.title.localeCompare(b.tool.title, "en"));
}
