import { Accessibility, Bot, ClipboardCheck, Eye, ListTree, Map as MapIcon, PanelTop, Tags } from "@lucide/vue";
import { toolsFor } from "./categories";

const tool = toolsFor("seo");

export const seo = [
  tool("og", "Open Graph Preview", "Compose link metadata and preview a social card.", PanelTop, "og facebook twitter"),
  tool("meta", "Meta Tag Generator", "Generate a page title, canonical link, and search tags.", Tags, "head html"),
  tool("robots", "Robots.txt Generator", "Set crawler rules and include a sitemap URL.", Bot, "robot"),
  tool("sitemap", "Sitemap Generator", "Turn a list of page URLs into an XML sitemap.", MapIcon, "search"),
  tool(
    "vision",
    "Color Blindness Simulator",
    "Simulate common color vision differences on an image.",
    Eye,
    "a11y deuteranopia",
  ),
  tool("aria", "ARIA Reference", "Search roles, required states, and accessible names.", Accessibility, "a11y wai"),
  tool(
    "headings",
    "Heading Analyzer",
    "Review HTML heading order, missing levels, and text.",
    ListTree,
    "outline a11y",
  ),
  tool(
    "audit",
    "Accessibility Auditor",
    "Check HTML for common accessibility issues.",
    ClipboardCheck,
    "a11y wcag aria alt labels",
  ),
];
