# Developing Devkit

[README](../README.md) · [Tool guide](tools.md) · [CI](ci.md) · [Hosting](../hosting/README.md)

Devkit uses Nuxt 4, Vue 3, TypeScript, npm, plain CSS, local variable fonts and Lucide icons. The library is prerendered at build time. A URL fragment selects the active tool so a static host can serve deep links without rewrites.

| Change                                                          | Source                                                |
| --------------------------------------------------------------- | ----------------------------------------------------- |
| Names, icons, keywords, categories, external resources          | [Catalog](../lib/catalog.ts)                          |
| Page names, deep links, search and ordering                     | [Library functions](../lib/library.ts)                |
| Navigation, keyboard controls and display preferences           | [Library state](../app/composables/useLibrary.ts)     |
| Top-level layout and workspace selection                        | [App](../app/app.vue)                                 |
| Library results, sorting and view controls                      | [Library screen](../app/components/screens/)          |
| Header, sidebar, input controls and file handling               | [Shared components](../app/components/shared/)        |
| Tool IDs and their lazy-loaded views                            | [Tool views](../app/tools/index.ts)                   |
| Current tab, tool and split pane                                | [Tool panel](../app/composables/useToolPanel.ts)      |
| File transfers, shortcuts, snippets and copy history            | [Workspace state](../app/composables/useWorkspace.ts) |
| Workspace tabs, live results, panel layouts and editor settings | [Workspace controls](../app/composables/useDesk.ts)   |
| Tool views                                                      | [Vue tools](../app/tools/)                            |
| Conversion, color, text and image logic                         | [Tool functions](../lib/)                             |
| Typography, responsive layout and colors                        | [Styles](../app/assets/)                              |
| Release validation, publishing and live probes                  | [Hosting scripts](../hosting/)                        |

## Component organization

Group complete tool views by feature under `app/tools/`. Put the smaller Vue components used to build them in `app/components/`. Choose the folder by what the component does. A palette control still belongs in `colors/` when an image tool uses it.

| Folder                                    | Responsibilities                                           | Examples                                        |
| ----------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------- |
| [screens](../app/components/screens/)     | Library results and display controls                       | ToolLibrary, LibraryControls                    |
| [shared](../app/components/shared/)       | App navigation and controls used across features           | AppHeader, LibrarySidebar, FileDrop, CopyButton |
| [editors](../app/components/editors/)     | Text inputs, results, line numbers and JSON tree rendering | EditorBox, OutputBox, LineGutter, TreeBranch    |
| [colors](../app/components/colors/)       | Palette display and export                                 | PaletteStrip, PaletteExport                     |
| [images](../app/components/images/)       | Image comparison, pixel differences and transfers          | ImageCompare, PixelDiff, ImageHandoff           |
| [workspace](../app/components/workspace/) | Tool placement, tabs and split view                        | ToolBench, ToolPanes, DeskToolbar, SplitPicker  |
| [dialogs](../app/components/dialogs/)     | Commands, settings, saved items and offline controls       | DeskDialog, ShortcutDialog, WorkspacePanel      |

[Nuxt](../nuxt.config.ts) scans both component roots with `pathPrefix: false`. Use a unique component filename across all folders so templates can refer to it by name without a directory prefix.

The [app shell](../app/app.vue) creates library and workspace state once. Components access it through `useLibrary()` and `useWorkspace()`. [ToolBench](../app/components/workspace/ToolBench.vue) creates a separate context for each mounted tool. Use `useToolPanel()` to read the active tool ID and tab. The panel key keeps a split pane’s drafts separate from the primary tool’s drafts.

[main.css](../app/assets/main.css) sets the import order. Put shared controls, editor surfaces and tool results in [workbench](../app/assets/workbench/). Use its container queries for changes that depend on pane width. Keep viewport rules in [responsive](../app/assets/responsive/) and tool-specific styles in the corresponding Vue file.

## Adding a tool

1. Add a unique, stable ID to the [catalog](../lib/catalog.ts). Favorites, history and deep links use it.
2. Choose a view in the appropriate [feature folder](../app/tools/) or add a new one. Put reusable transformations in `lib/`. Keep file contents in memory and load heavy dependencies when a tool opens.
3. Map the ID to its `Lazy` component from `#components` in [the view registry](../app/tools/index.ts). Several tools can share one view. Type checking catches missing mappings and misspelled IDs.
4. Add [unit tests](../tests/unit/) for the transformation and [browser tests](../tests/e2e/) for the controls. Check the tool on its own and alongside another tool in split view.

## Local data and offline mode

Run `node scripts/browser-support.mjs` after updating `@mdn/browser-compat-data` to rebuild the checked-in search index. The index covers HTML, CSS, JavaScript, SVG and web APIs. It loads when the compatibility tool opens.

The [release writer](../hosting/write-release.mjs) uses the Nuxt build ID and generated file list to produce the [offline worker](../hosting/offline.js). Test offline mode on the generated preview. Registration requires an explicit choice in Saved.

## Local checks

Run `npm run format` to apply Prettier and the shared ESLint spacing rules. Use `npm run check` to run all standard checks. Deployment tests create temporary local Git remotes. The browser tests serve the existing generated site on port 4387, separate from the manual preview on 4386.

Chromium renders fonts differently on macOS and Linux. Each platform has [its own reviewed screenshots](../tests/visual/baselines/). CI uses the pinned Linux Playwright image. To include desktop and mobile comparisons locally, run `DEVKIT_VISUAL=1 npm run test:e2e` after building. Review intended visual changes before updating the baselines with `DEVKIT_VISUAL=1 npm run test:e2e -- --project=visual --update-snapshots`. CI enables visual comparisons automatically.

## Brand files

The sidebar uses [mark.svg](../public/mark.svg). Edit [favicon.svg](../public/favicon.svg) for the high-contrast tab icon and [the preview layout](../scripts/social-preview.html) for link cards. Run `npm run icons` with Playwright Chromium installed to rebuild the ICO, PNGs, Safari pinned tab and sharing images.

[Nuxt](../nuxt.config.ts) links the Apple touch icons, manifest and sharing cards. [The manifest](../public/site.webmanifest) lists regular and maskable app icons. Keep the public file list in [verify-release.mjs](../hosting/verify-release.mjs) consistent with these assets.

[robots.txt](../public/robots.txt) points to [sitemap.xml](../public/sitemap.xml). The sitemap contains the canonical homepage because tools use URL fragments on that page.
