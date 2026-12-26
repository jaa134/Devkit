# Devkit

[![CI](https://github.com/jaa134/Devkit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jaa134/Devkit/actions/workflows/ci.yml) [![Nuxt 4](docs/images/badges/nuxt.svg)](nuxt.config.ts) [![Vue 3](docs/images/badges/vue.svg)](app/app.vue) [![TypeScript](docs/images/badges/typescript.svg)](tsconfig.json) [![Playwright](docs/images/badges/playwright.svg)](playwright.config.ts)

**Use 100 frontend tools in your browser.** Compress a batch of images, check the contrast of a color palette or turn a JSON response into a TypeScript type. Devkit processes your files and code locally. No account required.

[Open Devkit](https://devkit.jacob-alspaw.com/) · [Try split view](#try-split-view) · [Run locally](#run-locally) · [Tool guide](docs/tools.md) · [Development](docs/development.md) · [Deploy](#deploy)

<picture>
  <source media="(max-width: 600px)" srcset="docs/images/devkit-small.webp">
  <img src="docs/images/devkit.webp" alt="Devkit’s searchable tool library with favorites, recently used tools and eight categories.">
</picture>

## Pick a tool

Press **Ctrl K** or **⌘ K** to search by task, file format or tool name. Drop a file onto the dashboard to see which tools can open it. Star a tool to keep it in **Favorites**.

| Category   | Tools | What to try                                                                  |
| ---------- | ----: | ---------------------------------------------------------------------------- |
| Images     |    18 | Resize a photo, compress it and compare it with the original.                |
| Colors     |     8 | Extract a palette from an image and check every color pair for contrast.     |
| CSS        |    19 | Build a grid, adjust a shadow or tune a Bézier curve.                        |
| Code       |    17 | Format SQL, preview Markdown or compare JSON while ignoring key order.       |
| Text       |     8 | Change case, sort lines or build a Markdown table.                           |
| Converters |    11 | Convert pixels to rem, edit CSV files or generate a QR code.                 |
| Browser    |    11 | Check browser support, inspect keyboard events or look up HTTP status codes. |
| SEO & A11y |     8 | Preview a social card, check heading order or simulate color blindness.      |

The [full catalog](docs/tools.md#catalog) lists every tool. **Saved** lets you keep snippets and palettes in this browser and [enable offline access](docs/tools.md#saving-and-shortcuts).

## Try split view

1. Open **JSON Formatter** and keep the sample input.
2. Choose **Split view**, search for **JSON to Zod** and press **Enter**.
3. Select **Live link** to feed the formatted JSON into the schema generator.
4. Insert `"tools":100,` just after the opening `{` in the first editor. The schema gains a `"tools": z.number()` field.

<picture>
  <source media="(max-width: 600px)" srcset="docs/images/linked-small.webp">
  <img src="docs/images/linked.webp" alt="JSON Formatter feeds its result into JSON to Zod. The generated schema includes a numeric tools field.">
</picture>

**Unlink** lets you edit the second input independently. **Close split** keeps your original input. Use **Workspace** to save the pair and divider position for next time.

## Run locally

Use **Node.js 24** and npm. If you use nvm, run `nvm install` from the project directory before installing dependencies.

```sh
git clone https://github.com/jaa134/Devkit.git
cd Devkit
npm ci
npm run dev
```

Open the address Nuxt prints in your terminal.

## Development

The deployment tests use Bash and Git.

```sh
npx playwright install chromium firefox webkit
npm run check
```

`npm run check` runs all three stages locally without publishing. You can also run them separately.

| Command               | What it checks                                        |
| --------------------- | ----------------------------------------------------- |
| `npm run check:code`  | Lint, formatting, types and unit tests                |
| `npm run test:deploy` | Publishing and live verification with local test data |
| `npm run check:site`  | Static build, release files and browser tests         |

The [development guide](docs/development.md) maps the project files and explains [how to add a tool](docs/development.md#adding-a-tool). The [design audit](docs/design-audit.md) covers desktop, mobile and split layouts.

[Report a bug](https://github.com/jaa134/Devkit/issues/new?template=bug_report.yml) · [Suggest a tool](https://github.com/jaa134/Devkit/issues/new?template=tool_request.yml)

## Deploy

Run `npm run build` followed by `npm run preview` to inspect the static site [locally](http://127.0.0.1:4386/).

After a push to `main` passes both CI jobs, GitHub Actions publishes the tested static files to the root of [`production`](https://github.com/jaa134/Devkit/tree/production).
Configure Hostinger’s Git integration to pull that branch. CI then verifies the [live site](https://devkit.jacob-alspaw.com/).

[CI commands and troubleshooting](docs/ci.md) · [Hosting guide](hosting/README.md) · [GitHub Actions](https://github.com/jaa134/Devkit/actions/workflows/ci.yml) · [Third-party notices](public/notices.txt)
