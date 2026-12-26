export function parseAgent(ua: string) {
  const browser = [
    ["Edge", /Edg(?:A|iOS)?\/([\d.]+)/],
    ["Opera", /OPR\/([\d.]+)/],
    ["Firefox", /(?:Firefox|FxiOS)\/([\d.]+)/],
    ["Chrome", /(?:Chrome|CriOS)\/([\d.]+)/],
    ["Safari", /Version\/([\d.]+).*Safari/],
    ["Internet Explorer", /(?:MSIE |rv:)([\d.]+).*Trident/],
  ] as const;

  const match = browser.find(([, re]) => re.test(ua));

  const platform = [
    ["iOS", /(?:iPhone|iPad).*OS ([\d_]+)/],
    ["Android", /Android ([\d.]+)/],
    ["Windows NT", /Windows NT ([\d.]+)/],
    ["macOS", /Mac OS X ([\d_]+)/],
    ["ChromeOS", /CrOS [^ ]+ ([\d.]+)/],
    ["Linux", /Linux/],
  ] as const;

  const os = platform.find(([, re]) => re.test(ua));

  return {
    Browser: match?.[0] ?? "Unknown",
    Version: match?.[1].exec(ua)?.[1] ?? "Unknown",
    Platform: os?.[0] ?? "Unknown",
    "OS version": os?.[1].exec(ua)?.[1]?.replaceAll("_", ".") ?? "Unknown",
    Device: /iPad|Tablet|Android(?!.*Mobile)/i.test(ua)
      ? "Tablet"
      : /Mobile|iPhone/i.test(ua)
        ? "Phone"
        : /Windows|Macintosh|Linux/.test(ua)
          ? "Desktop"
          : "Unknown",
  };
}
