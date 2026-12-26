export function webURL(text: string) {
  const url = new URL(text.trim());
  if (!["http:", "https:"].includes(url.protocol)) throw Error("Use an absolute HTTP or HTTPS URL.");
  return url;
}

export function escaped(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function sitemap(input: string) {
  const urls = [
    ...new Set(
      input
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((s) => webURL(s).href),
    ),
  ];

  if (!urls.length) return "";
  if (urls.length > 50000) throw Error("A sitemap can include up to 50,000 URLs.");
  if (new Set(urls.map((s) => new URL(s).origin)).size > 1) throw Error("Use one site per sitemap.");

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((s) => "  <url><loc>" + escaped(s) + "</loc></url>").join("\n") +
    "\n</urlset>"
  );
}

export function headings(text: string) {
  const template = document.createElement("template");
  template.innerHTML = text;

  let prev = 0,
    top = 0;

  return Array.from(template.content.querySelectorAll("h1,h2,h3,h4,h5,h6"), (el) => {
    const level = Number(el.tagName[1]);
    const label = el.textContent?.trim() || el.getAttribute("aria-label") || el.querySelector("img")?.alt || "";
    const issues: string[] = [];
    if (!label) issues.push("Empty heading");
    if (level === 1 && ++top > 1) issues.push("Review additional H1");
    if (level > prev + 1) issues.push("Missing H" + (prev + 1));
    prev = level;
    return { level, label, issues };
  });
}
