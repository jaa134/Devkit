import { images } from "./images";
import { colors } from "./colors";
import { css } from "./css";
import { code } from "./code";
import { text } from "./text";
import { converters } from "./converters";
import { browser } from "./browser";
import { seo } from "./seo";
import { popularity } from "./order";

export { categories, categoryKeys, type Category } from "./categories";
export { resources } from "./resources";
export { latest } from "./order";

const all = [...images, ...colors, ...css, ...code, ...text, ...converters, ...browser, ...seo];
export type Tool = (typeof all)[number];
export type ToolId = Tool["id"];

function rank(tool: Tool) {
  return popularity.get(tool.id) ?? all.length;
}

export const tools = all.sort((a, b) => rank(a) - rank(b));

const index = new Map<string, Tool>(tools.map((tool) => [tool.id, tool]));

export function toolById(id: string) {
  return index.get(id);
}

export function isToolId(value: unknown): value is ToolId {
  return typeof value === "string" && index.has(value);
}

export function toolsById(ids: readonly string[]) {
  return ids.map(toolById).filter((tool) => tool !== undefined);
}
