import { decodeHTML, escapeText } from "entities";

export const cases = [
  "camelCase",
  "PascalCase",
  "kebab-case",
  "snake_case",
  "CONSTANT_CASE",
  "Title Case",
  "UPPERCASE",
  "lowercase",
];

export function convertCase(text: string, mode: string) {
  if (mode === "UPPERCASE") return text.toUpperCase();
  if (mode === "lowercase") return text.toLowerCase();

  const words =
    text
      .replace(/(\p{Ll}|\d)(\p{Lu})/gu, "$1 $2")
      .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2")
      .toLowerCase()
      .match(/[\p{L}\p{M}\d]+/gu) ?? [];

  const title = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1));

  switch (mode) {
    case "PascalCase":
      return title.join("");
    case "Title Case":
      return title.join(" ");
    case "snake_case":
      return words.join("_");
    case "CONSTANT_CASE":
      return words.join("_").toUpperCase();
    case "kebab-case":
      return words.join("-");
    default:
      return (words[0] ?? "") + title.slice(1).join("");
  }
}

export function slug(text: string) {
  return text
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\d]+/gu, "-")
    .replace(/^-|-$/g, "");
}

export function entities(input: string, decode: boolean) {
  return decode ? decodeHTML(input) : escapeText(input).replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

const sentences = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Integer a tortor in lacus laoreet tristique.",
  "Nulla facilisi. Curabitur eu ipsum ligula.",
  "Mauris hendrerit sem ac purus dictum, a luctus tellus hendrerit.",
  "Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae.",
  "Donec quis enim quis turpis hendrerit maximus.",
  "Cras convallis ex nec magna dictum, ut dignissim lacus fermentum.",
  "Nam nec urna nibh. Morbi eget erat ullamcorper, hendrerit leo at, egestas enim.",
];

export function lorem(amount: number) {
  return Array.from({ length: amount }, (_, i) =>
    Array.from({ length: 4 + (i % 2) }, (_, j) => sentences[(i * 3 + j) % sentences.length]).join(" "),
  ).join("\n\n");
}
