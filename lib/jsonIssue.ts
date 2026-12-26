// JSON.parse reports different (and sometimes missing) positions in each browser.
// Scan only rejected input, keeping the original source and number tokens intact.
export function jsonIssue(source: string) {
  const text = source.replace(/\r\n?/g, "\n");
  let offset = 0;
  const spaces = /[ \n\t]*/y;
  const string = /"(?:[^"\\\p{Cc}]|[\u007f-\u009f]|\\(?:["\\/bfnrt]|u[\da-fA-F]{4}))*"/uy;
  const primitive = /(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+-]?\d+)?)/y;
  const stack: ("}" | "]")[] = [];
  type State = "key" | "colon" | "value" | "separator";
  let state: State = "value";

  function issue(message: string, at = offset) {
    const lines = text.slice(0, at).split("\n");
    return { message, offset: at, line: lines.length, column: lines.at(-1)!.length + 1 };
  }

  function take(pattern: RegExp) {
    pattern.lastIndex = offset;
    if (!pattern.test(text)) return false;
    offset = pattern.lastIndex;
    return true;
  }

  while (offset <= text.length) {
    take(spaces);
    const char = text[offset];
    const close = stack.at(-1);

    if (state === "separator") {
      if (!close) return char ? issue("Unexpected text after the JSON value.") : undefined;

      if (char === close) {
        stack.pop();
        offset++;
        continue;
      }

      if (char !== ",") return issue("Expected a comma or " + close + ".");
      const comma = offset++;
      take(spaces);
      if (text[offset] === close) return issue("Remove this trailing comma.", comma);
      state = close === "}" ? "key" : "value";
    } else if (state === "key") {
      if (!take(string)) return issue("Enclose the property name in double quotes.");
      state = "colon";
    } else if (state === "colon") {
      if (char !== ":") return issue("Add a colon after the property name.");
      offset++;
      state = "value";
    } else if (char === "{" || char === "[") {
      const end = char === "{" ? "}" : "]";
      offset++;
      take(spaces);

      if (text[offset] === end) {
        offset++;
        state = "separator";
      } else {
        stack.push(end);
        state = char === "{" ? "key" : "value";
      }
    } else {
      if (!take(string) && !take(primitive))
        return issue(
          char === '"'
            ? "Check this string for an invalid escape or a missing closing quote."
            : "Expected a JSON value.",
        );
      state = "separator";
    }
  }
}
