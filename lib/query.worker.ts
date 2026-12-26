import { Validator } from "@cfworker/json-schema";
import { paths, query } from "jsonpath-rfc9535";

self.onmessage = ({ data }) => {
  try {
    const { value, schema, draft, expression, showPaths, id } = data;

    if (id === "schema") {
      if (typeof schema !== "boolean" && (!schema || typeof schema !== "object" || Array.isArray(schema)))
        throw Error("Enter a JSON Schema object or boolean.");
      const result = new Validator(schema, draft, false).validate(value);

      self.postMessage({
        status: result.valid ? "Valid · Matches schema" : "Invalid · " + result.errors.length + " validation messages",
        text: result.valid
          ? "The document matches the selected schema."
          : result.errors.map((e) => e.instanceLocation + " · " + e.error).join("\n"),
        invalid: !result.valid,
      });
    } else {
      const matches = (showPaths ? paths : query)(value, expression);
      self.postMessage({ status: matches.length + " matches", text: JSON.stringify(matches, null, 2) });
    }
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : String(e) });
  }
};
