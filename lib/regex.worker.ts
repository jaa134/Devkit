interface MatchRequest {
  pattern: string;
  flags: string;
  input: string;
}

self.onmessage = ({ data }: { data: MatchRequest }) => {
  try {
    const expression = new RegExp(data.pattern, data.flags);
    const lines: string[] = [];

    for (const match of data.input.matchAll(
      expression.global ? expression : new RegExp(expression.source, expression.flags + "g"),
    )) {
      lines.push(
        "[" +
          match.index +
          "] " +
          JSON.stringify(match[0]) +
          (match.length > 1 ? "  Groups " + JSON.stringify(match.slice(1)) : ""),
      );

      if (!expression.global || lines.length === 1000) break;
    }

    self.postMessage({ text: lines.length ? lines.join("\n") : "No matches", count: lines.length });
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : "Invalid expression" });
  }
};
