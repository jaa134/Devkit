# Devkit

[![Nuxt 4](docs/images/badges/nuxt.svg)](nuxt.config.ts) [![Vue 3](docs/images/badges/vue.svg)](app/app.vue) [![TypeScript](docs/images/badges/typescript.svg)](tsconfig.json) [![Playwright](docs/images/badges/playwright.svg)](playwright.config.ts)

**100 tools for frontend development.** Search eight categories, drop files onto the dashboard or open two tools side by side. The library and editors use a compact, dark layout. Files, colors and code are processed in the browser. The separate Resources page links to 18 external sites.

[Run locally](#run-locally) · [Tool guide](docs/tools.md) · [Design audit](docs/design-audit.md) · [Development](docs/development.md) · [CI](docs/ci.md) · [Hosting](hosting/README.md)

<picture>
  <source media="(max-width: 600px)" srcset="docs/images/devkit-small.webp">
  <img src="docs/images/devkit.webp" alt="Devkit with a category sidebar, search, favorites and the tool grid.">
</picture>

## Run locally

Use Node.js 24 and npm. With nvm, run `nvm install` inside the project directory.

```sh
npm ci
npm run dev
```

Open the address Nuxt prints. For the production build, run `npm run build`, `npm run verify:release` and `npm run preview`, then open [the preview](http://127.0.0.1:4386/). The generated site needs an HTTP server to load its modules and regular expression worker.

## Using the workspace

- Press **⌘ K** or **Ctrl K** to search. Press **?** to assign keyboard shortcuts.
- Select **+** to open a workspace tab. Use **Workspace** to save a layout, adjust the editor, or enable local draft saving. Open the command palette with **Ctrl + Shift + P** or **⌘ + Shift + P**.
- Use **Split view** to search for a second tool or choose a suggested pairing. **Close split** returns to your first tool without losing its input.
- Select **Keep** to name and save an output in your browser. Open **Saved** to manage snippets, copy history and offline access.
- Open **Universal Pretty Printer** to format or minify nine languages. Switch to **Tree view** to search nested JSON.

## Development

```sh
npx playwright install chromium firefox webkit
npm run check
```

The checks cover linting, formatting, types, unit tests, local deployment tests, a static build, release verification and browser tests. See [development](docs/development.md) for the source layout and [CI](docs/ci.md) for individual commands.

## Deployment

The included GitHub Actions workflow targets `jaa134/Devkit` with the default site root `https://devkit.jacob-alspaw.com/`. Confirm the target, set the production environment to allow only `main`, and configure Hostinger to deploy the root of `production` before the first release. The workflow creates that branch from the tested static output. Keep all source changes on `main` or a feature branch.
