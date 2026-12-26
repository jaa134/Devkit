const siteUrl = "https://devkit.jacob-alspaw.com/";
const title = "Devkit · Frontend Toolkit";

const description =
  "Use 100 frontend tools in your browser. Compress images, build color palettes, generate CSS and format code. Your files stay on your device.";

const previewAlt = "Devkit’s 100 frontend tools include Image Compressor, Palette Generator and JSON Formatter.";

function openGraphImage(name: string, width: number, height: number) {
  return [
    { property: "og:image", content: new URL(name, siteUrl).href },
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:width", content: String(width) },
    { property: "og:image:height", content: String(height) },
    { property: "og:image:alt", content: previewAlt },
  ].map((tag) => ({ ...tag, key: name + "-" + tag.property }));
}

export default defineNuxtConfig({
  compatibilityDate: "2025-09-01",
  experimental: { payloadExtraction: false },
  devtools: { enabled: false },
  hooks: {
    // Load scripts and styles for a tool when its panel opens.
    "build:manifest"(manifest) {
      for (const chunk of Object.values(manifest)) {
        if (!chunk.isEntry) chunk.prefetch = false;
      }
    },
  },
  vite: { worker: { format: "es" } },
  components: [
    { path: "~/components", pathPrefix: false },
    { path: "~/tools", pathPrefix: false, extensions: ["vue"] },
  ],
  css: ["@fontsource-variable/outfit", "@fontsource-variable/dm-sans", "~/assets/main.css"],
  app: {
    head: {
      title,
      htmlAttrs: { lang: "en" },
      meta: [
        { name: "color-scheme", content: "dark" },
        { name: "description", content: description },
        { name: "application-name", content: "Devkit" },
        { name: "theme-color", content: "#0d0f14" },
        { name: "robots", content: "index, follow, max-image-preview:large" },
        { name: "apple-mobile-web-app-status-bar-style", content: "black" },
        { name: "apple-mobile-web-app-title", content: "Devkit" },
        { name: "mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Devkit" },
        { property: "og:url", content: siteUrl },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        ...openGraphImage("social-wide.png", 1200, 630),
        ...openGraphImage("social-square.png", 1200, 1200),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: new URL("social-preview.png", siteUrl).href },
        { name: "twitter:image:alt", content: previewAlt },
      ],
      link: [
        { rel: "canonical", href: siteUrl },
        { rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
        { rel: "icon", href: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
        { rel: "icon", href: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
        { rel: "icon", href: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml", sizes: "any" },
        ...[120, 152, 167].map((size) => ({
          rel: "apple-touch-icon" as const,
          sizes: size + "x" + size,
          href: "/icons/apple-touch-icon-" + size + ".png",
        })),
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
        { rel: "mask-icon", href: "/icons/pinned-tab.svg", color: "#8062f4" },
        { rel: "manifest", href: "/site.webmanifest" },
      ],
    },
  },
});
