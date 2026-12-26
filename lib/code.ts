export function prettyJson(input: string, spaces: number) {
  JSON.parse(input);
  // Reflow the original tokens so large integers and exponential notation round-trip.
  const gap = " ".repeat(spaces);
  let depth = 0;
  let previous = "";
  let output = "";

  for (const token of input.match(/"(?:[^"\\]|\\.)*"|[^\s]/g) ?? []) {
    if (token === "}" || token === "]") {
      depth--;
      if (spaces && previous !== "{" && previous !== "[") output += "\n" + gap.repeat(depth);
    } else if (spaces && (previous === "{" || previous === "[" || previous === ",")) {
      output += "\n" + gap.repeat(depth);
    }

    if (token === "{" || token === "[") depth++;
    output += spaces && token === ":" ? ": " : token;
    previous = token;
  }

  return output;
}

export function sortedJsonForDiff(input: string) {
  JSON.parse(input);
  // Read the validated tokens directly to preserve large numbers and repeated keys.
  // Colons, commas and whitespace outside strings are rebuilt for the comparison.
  const tokens = input.match(/"(?:[^"\\]|\\.)*"|[{}[\]]|[\w.+-]+/g)!;
  let index = 0;

  function readValue(indent: string): string {
    const token = tokens[index++]!;
    if (token !== "{" && token !== "[") return token.startsWith('"') ? JSON.stringify(JSON.parse(token)) : token;

    const object = token === "{";
    const end = object ? "}" : "]";
    const entries: { key: string; value: string }[] = [];
    const padding = indent + "  ";

    while (tokens[index] !== end) {
      const key = object ? JSON.parse(tokens[index++]!) : "";
      entries.push({ key, value: readValue(padding) });
    }

    index++;
    if (!entries.length) return token + end;
    if (object) entries.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));

    const lines = entries.map(({ key, value }) => padding + (object ? JSON.stringify(key) + ": " : "") + value);
    return token + "\n" + lines.join(",\n") + "\n" + indent + end;
  }

  return readValue("");
}

export async function formatCode(input: string, parser: string, tabWidth: number) {
  const { format } = await import("prettier/standalone");

  const plugins =
    parser === "html"
      ? [await import("prettier/plugins/html")]
      : parser === "css"
        ? [await import("prettier/plugins/postcss")]
        : [
            await import("prettier/plugins/estree"),
            parser === "typescript"
              ? await import("prettier/plugins/typescript")
              : await import("prettier/plugins/babel"),
          ];

  return format(input, { parser, plugins, tabWidth });
}

export function safePreview(html: string) {
  // Build in an inert template before passing the markup to a scriptless, opaque origin.
  const template = document.createElement("template");
  template.innerHTML = html;

  template.content
    .querySelectorAll("script,base,meta,link,iframe,object,embed,frame,portal,template")
    .forEach((el) => el.remove());

  template.content.querySelectorAll("a,area").forEach((a) => {
    a.removeAttribute("href");
    a.removeAttribute("xlink:href");
  });

  return (
    `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'">
 <style>:root{color-scheme:dark;background:#101116;color:#f2f2f8;font:16px/1.6 system-ui;overflow-wrap:anywhere}body{padding:12px}img{max-width:100%}a{color:#bda7ff}code,pre{background:#242331;white-space:pre-wrap}pre{padding:12px}</style>` +
    template.innerHTML
  );
}
