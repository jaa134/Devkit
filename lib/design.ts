export type Token = { key: string; value: string };

export function tokenOutput(tokens: Token[], mode: string) {
  const names = new Set<string>();

  const rows = tokens.map(({ key, value }) => {
    const name = key.trim().replace(/^--/, "");
    if (!/^[a-zA-Z][\w-]*$/.test(name) || names.has(name))
      throw Error("Each token needs a unique name starting with a letter.");
    if (!value.trim()) throw Error("Fill in the value for " + name + ".");
    names.add(name);
    return [name, value.trim()] as const;
  });

  if (mode === "JSON") return JSON.stringify(Object.fromEntries(rows), null, 2);
  const lines = rows.map(([k, v]) => "  --" + k + ": " + v + ";").join("\n");
  return (mode === "CSS" ? ":root" : "@theme") + " {\n" + lines + "\n}";
}

export function typeScale(base: number, ratio: number) {
  return Array.from({ length: 9 }, (_, i) => {
    const px = base * ratio ** (i - 2);

    return {
      label: ["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl"][i],
      px: Number(px.toFixed(2)),
      rem: Number((px / 16).toFixed(4)),
    };
  });
}
