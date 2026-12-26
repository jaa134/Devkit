# Developing Devkit

[README](../README.md) · [Tool guide](tools.md) · [CI](ci.md) · [Hosting](../hosting/README.md)

Devkit uses Nuxt 4, Vue 3, TypeScript, npm, plain CSS, local variable fonts and Lucide icons. The library is prerendered at build time. A URL fragment selects the active tool so a static host can serve deep links without rewrites.

| Change                                                | Source                                                         |
| ----------------------------------------------------- | -------------------------------------------------------------- |
| Names, icons, keywords and categories                 | [Catalog](../lib/catalog/)                                     |
| Page names, deep links, search and ordering           | [Library functions](../lib/catalog/library.ts)                 |
| Default order and new tools                           | [Order](../lib/catalog/order.ts)                               |
| Split-view suggestions and search                     | [Pairings](../lib/catalog/pairings.ts)                         |
| External resources                                    | [Links](../lib/catalog/resources.ts)                           |
| Navigation, keyboard controls and display preferences | [Library state](../app/composables/useLibrary.ts)              |
| Top-level layout and workspace selection              | [App](../app/app.vue)                                          |
| Library results, sorting and view controls            | [Library components](../app/components/library/)               |
| Input controls and file handling                      | [Shared components](../app/components/shared/)                 |
| Tool IDs and their lazy-loaded views                  | [Tool views](../app/tools/index.ts)                            |
| Current tab, tool and split pane                      | [Tool panel](../app/composables/useToolPanel.ts)               |
| Workspace setup and active panels                     | [Workspace](../app/composables/useWorkspace.ts)                |
| File and text transfers                               | [Transfers](../app/composables/useWorkspaceTransfers.ts)       |
| Page-level drag and drop                              | [Drop events](../app/composables/useWorkspaceDrop.ts)          |
| Keyboard commands and bindings                        | [Shortcuts](../app/composables/useWorkspaceShortcuts.ts)       |
| Saved items and per-tab copy history                  | [Snippets](../app/composables/useWorkspaceSnippets.ts)         |
| Browser storage for saved items and preferences       | [Storage](../app/composables/useWorkspaceStorage.ts)           |
| Workspace tabs and saved layouts                      | [Workspace tabs](../app/composables/useWorkspaceTabs.ts)       |
| Drafts, linked results and editor settings            | [Workspace editors](../app/composables/useWorkspaceEditors.ts) |
| Tool views                                            | [Vue tools](../app/tools/)                                     |
| Conversion, color, text and image logic               | [Tool functions](../lib/)                                      |
| Typography, responsive layout and colors              | [Styles](../app/assets/)                                       |
| Release validation, publishing and live probes        | [Hosting scripts](../hosting/)                                 |

## Component organization

Each tool has one root Vue file in its dashboard category. Start with the tool ID in the URL. For `#resize`, look up `resize` in the [view registry](../app/tools/index.ts). It opens [ImageResizer.vue](../app/tools/images/ImageResizer.vue).

| What you’re changing                | Where it belongs                   | Example                                                               |
| ----------------------------------- | ---------------------------------- | --------------------------------------------------------------------- |
| One tool’s interface                | `app/tools/<category>/`            | [ImageResizer](../app/tools/images/ImageResizer.vue)                  |
| A control specific to that category | `app/tools/<category>/components/` | [DimensionFields](../app/tools/images/components/DimensionFields.vue) |
| State shared within one category    | Beside its views                   | [useImageDimensions](../app/tools/images/useImageDimensions.ts)       |
| Reusable calculations               | `lib/`                             | [Image functions](../lib/images/canvas.ts)                            |

For example, [Image to Palette](../app/tools/colors/ImagePalette.vue) lives under Colors. It uses the [image uploader](../app/components/shared/ImageWorkspace.vue) and [palette export controls](../app/components/shared/PaletteExport.vue). Each root owns its inputs, options and output.

### App components

Use [app/components](../app/components/) for the app shell and controls used by multiple features.

| Folder                                    | Responsibilities                              | Examples                                                  |
| ----------------------------------------- | --------------------------------------------- | --------------------------------------------------------- |
| [layout](../app/components/layout/)       | Persistent navigation and search              | AppHeader, AppSidebar                                     |
| [library](../app/components/library/)     | Dashboard results, cards and display controls | ToolLibrary, ToolCard, LibraryControls                    |
| [shared](../app/components/shared/)       | General controls used across features         | FileDrop, CopyButton, FavoriteButton                      |
| [editors](../app/components/editors/)     | Editing and output controls                   | EditorBox, OutputBox, LineGutter                          |
| [workspace](../app/components/workspace/) | Tool placement, tabs and split view           | WorkspaceTabs, WorkspacePanels, ToolRenderer, SplitView   |
| [dialogs](../app/components/dialogs/)     | Modal windows and their controls              | OpenWithDialog, SavedItemsDialog, WorkspaceSettingsDialog |

[Nuxt](../nuxt.config.ts) scans both component roots with `pathPrefix: false`. Use a unique component filename across all folders so templates can refer to it by name without a directory prefix.

### State and styles

The [app shell](../app/app.vue) creates library and workspace state once. Components access it through `useLibrary()` and `useWorkspace()`.

[ToolRenderer](../app/components/workspace/ToolRenderer.vue) creates a separate context for each mounted tool. Use `useToolPanel()` to read the active tool ID and tab. The panel key keeps a split pane’s drafts separate from the primary tool’s drafts.

[main.css](../app/assets/main.css) sets the import order. Put shared controls, editor surfaces and tool results in [workbench](../app/assets/workbench/). Use its container queries for changes that depend on pane width. Keep viewport rules in [responsive](../app/assets/responsive/) and tool-specific styles in the corresponding Vue file.

## Adding a tool

1. Choose a stable ID in the matching [catalog category](../lib/catalog/), such as [images](../lib/catalog/images.ts). Favorites, history and deep links use it. Unranked tools appear last in Popular.
2. Create one Vue file directly in the matching [category folder](../app/tools/). Share controls and functions where useful. Keep the tool’s behavior in its own root component.
3. Map the ID to its own lazy import in the [view registry](../app/tools/index.ts). The [registry test](../tests/unit/tool-views.test.ts) checks for missing, reused, misplaced and unregistered components.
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
