import { formatCode } from "./format";
import { html, svg, find, hastToReact } from "property-information";

export const vector =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80">\n  <!-- Rectangle -->\n  <g><rect x="10" y="10" width="100" height="60" rx="12" fill="#8f7beb" /></g>\n</svg>';

export function asJsx(source: string) {
  const template = document.createElement("template");
  template.innerHTML = source;

  function render(node: Node): string {
    if (node.nodeType === 3) return (node.textContent || "").replace(/[{}<>]/g, (c) => "{" + JSON.stringify(c) + "}");
    if (!(node instanceof Element) || node.localName === "script") return "";
    const tag = node.localName;
    const schema = node.namespaceURI?.includes("svg") ? svg : html;
    let start = "<" + tag;

    for (const attr of node.attributes) {
      if (/^on/i.test(attr.name)) continue;

      if (attr.name === "style") {
        const style = (node as HTMLElement).style;
        const record: Record<string, string> = {};

        for (const prop of Array.from(style)) {
          const key = prop.startsWith("--")
            ? prop
            : prop.replace(/^-ms-/, "ms-").replace(/-([a-z])/g, (_, c) => c.toUpperCase());

          record[key] = style.getPropertyValue(prop);
        }

        start += " style={" + JSON.stringify(record) + "}";
        continue;
      }

      const info = find(schema, attr.name);
      const key = /^(aria-|data-)/.test(attr.name) ? attr.name : hastToReact[info.property] || info.property;
      start += " " + key + (info.boolean ? "" : "={" + JSON.stringify(attr.value) + "}");
    }

    const children = [...node.childNodes].map(render).join("");
    return children ? start + ">" + children + "</" + tag + ">" : start + " />";
  }

  const nodes = [...template.content.childNodes].filter((n) => n.nodeType === 1 || n.textContent?.trim());
  const body = nodes.map(render).join("");
  return nodes.length === 1 && nodes[0]?.nodeType === 1 ? body : "<>" + body + "</>";
}

export function reactComponent(source: string, name: string) {
  const jsx = asJsx(source);
  return formatCode("export default function " + name + "() {return (" + jsx + ");}", "babel", 2);
}

export function mockRows(schema: string, n: number) {
  const obj = JSON.parse(schema);
  const fields = Object.entries(obj);
  if (!fields.length || Array.isArray(obj) || typeof obj !== "object")
    throw Error("Enter an object with at least one field.");
  const names = ["Alex Rivera", "Sam Chen", "Noah Singh", "Mina Park", "Jordan Lee", "Taylor Hall"];

  return Array.from({ length: n }, (_, i) =>
    Object.fromEntries(
      fields.map(([k, kind]) => {
        const name = names[i % names.length]!;
        let value: unknown;

        switch (kind) {
          case "name":
            value = name;
            break;
          case "id":
            value = i + 1;
            break;
          case "uuid":
            value = crypto.randomUUID();
            break;
          case "email":
            value = name.split(" ")[0]!.toLowerCase() + (i + 1) + "@example.com";
            break;
          case "boolean":
            value = Math.random() > 0.5;
            break;
          case "number":
            value = Math.round(Math.random() * 9999) / 100;
            break;
          case "date":
            value = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
            break;
          default:
            value = Array.isArray(kind) ? kind[Math.floor(Math.random() * kind.length)] : kind;
        }

        return [k, value];
      }),
    ),
  );
}
