import { selectorSpecificity, compare } from "@csstools/selector-specificity";
import selectorParser from "postcss-selector-parser";
import postcss from "postcss";
import values from "postcss-value-parser";

export function specificity(input: string) {
  const selectors = input
    .split(/\r?\n/)
    .filter((s) => s.trim())
    .flatMap((line) => selectorParser().astSync(line).nodes);

  const rows = selectors.map((s, index) => ({ index, selector: s.toString().trim(), score: selectorSpecificity(s) }));
  return rows.sort((a, b) => compare(b.score, a.score) || b.index - a.index);
}

export function variables(input: string) {
  const props = new Map<string, { definitions: string[]; uses: number; fallbacks: number }>();

  function info(key: string) {
    if (!props.has(key)) props.set(key, { definitions: [], uses: 0, fallbacks: 0 });
    return props.get(key)!;
  }

  const root = postcss.parse(input);

  root.walkDecls((decl) => {
    if (decl.prop.startsWith("--"))
      info(decl.prop).definitions.push("L" + decl.source?.start?.line + " · " + decl.value);

    values(decl.value).walk((node) => {
      if (node.type !== "function" || node.value.toLowerCase() !== "var") return;
      const ident = node.nodes.find((n) => n.type === "word");
      if (!ident?.value.startsWith("--")) return;
      const item = info(ident.value);
      item.uses++;
      if (node.nodes.some((n) => n.type === "div" && n.value === ",")) item.fallbacks++;
    });
  });

  return [...props.entries()].map(([key, { definitions, uses, fallbacks }]) => ({
    key,
    definitions,
    uses,
    status:
      [
        !definitions.length ? (uses === fallbacks ? "Fallback only" : "Missing") : "",
        definitions.length > 1 ? "Duplicate" : "",
        !uses ? "Unused" : "",
      ]
        .filter(Boolean)
        .join(" · ") || "Used",
  }));
}

export function auditHtml(input: string) {
  // Parse into an inert template. Never mount the pasted document.
  const template = document.createElement("template");
  template.innerHTML = input;
  const root = template.content;
  const issues: { target: string; advice: string }[] = [];
  const ids = new Map<string, Element>();

  const labels = new Set(
    [...root.querySelectorAll("label[for]")].filter((l) => l.textContent.trim()).map((l) => l.getAttribute("for")),
  );

  function report(el: Element, advice: string) {
    issues.push({ target: el.outerHTML.split(">")[0]!.slice(0, 160) + ">", advice });
  }

  for (const el of root.querySelectorAll("[id]")) {
    if (ids.has(el.id)) report(el, "Use a unique ID. Another element already uses this ID.");
    ids.set(el.id, el);
  }

  let level = 0;

  for (const el of root.querySelectorAll("*")) {
    if (el.closest("[hidden],script,style,template")) continue;
    const tag = el.localName;
    const references = el.getAttribute("aria-labelledby")?.trim().split(/\s+/).filter(Boolean) ?? [];
    if (references.some((id) => !ids.has(id))) report(el, "Point aria-labelledby to an existing ID.");
    const name = el.getAttribute("aria-label")?.trim() || references.some((id) => ids.get(id)?.textContent.trim());
    const content = name || el.textContent.trim() || el.querySelector('img[alt]:not([alt=""])');
    if (el.matches('img,input[type="image"]') && !el.hasAttribute("alt") && !name)
      report(el, 'Add an alt attribute. Use alt="" for decorative images.');
    if (el.matches('button,a[href],[role="button"],[role="link"]') && !content)
      report(el, "Give this control a visible label or an accessible name.");
    if (
      el.matches(
        'input:not([type="hidden"],[type="submit"],[type="button"],[type="reset"],[type="image"]),select,textarea',
      ) &&
      !name &&
      !labels.has(el.id) &&
      !el.closest("label")?.textContent.trim()
    )
      report(el, "Associate a label with this form field.");
    if (tag === "iframe" && !el.getAttribute("title")?.trim()) report(el, "Describe the frame with a title.");
    if (el.hasAttribute("tabindex") && Number(el.getAttribute("tabindex")) > 0)
      report(el, "Avoid a positive tabindex. Follow the document order.");

    if (/^h[1-6]$/.test(tag)) {
      const n = Number(tag[1]);
      if (level && n > level + 1) report(el, "Heading level skipped after h" + level + ".");
      if (!content) report(el, "Provide a heading name.");
      level = n;
    }
  }

  return issues;
}
