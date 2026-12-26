import {
  Ampersand,
  ArrowDownAZ,
  CaseSensitive,
  LetterText,
  Link2,
  Replace,
  TableProperties,
  TextCursorInput,
} from "@lucide/vue";
import { toolsFor } from "./categories";

const tool = toolsFor("text");

export const text = [
  tool(
    "case",
    "Case Converter",
    "Change text to camelCase, kebab-case, and more.",
    CaseSensitive,
    "uppercase lowercase snake pascal",
  ),
  tool(
    "count",
    "Word Counter",
    "Count words, characters, lines, and reading time.",
    TextCursorInput,
    "length letter statistics",
  ),
  tool("lorem", "Lorem Ipsum", "Generate placeholder text for mockups.", LetterText, "dummy content filler paragraphs"),
  tool("slug", "Slug Generator", "Turn titles into clean, URL-friendly slugs.", Link2, "slugify permalink"),
  tool(
    "lines",
    "Line Sorter",
    "Sort, reverse, or deduplicate lines of text.",
    ArrowDownAZ,
    "alphabetize unique remove duplicates",
  ),
  tool("replace", "Find & Replace", "Replace text and count matching phrases.", Replace, "search substitution"),
  tool("entities", "HTML Entities", "Escape or decode special HTML characters.", Ampersand, "ampersand lt gt symbols"),
  tool(
    "tablemd",
    "Markdown Table Builder",
    "Turn CSV or TSV rows into a Markdown table.",
    TableProperties,
    "spreadsheet github gfm",
  ),
];
