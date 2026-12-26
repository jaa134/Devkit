# Tool guide

[README](../README.md) · [Development](development.md) · [Catalog](../lib/catalog/index.ts)

Use **⌘ K** on macOS or **Ctrl K** on other platforms to search by tool name, file format or task. Arrow keys move through results and Enter opens the selected tool. Press **?** outside an editor for more shortcuts.

Choose **New tools** to see the latest additions. Select a star to add a favorite. The browser stores favorites, the last 20 tool IDs, the chosen view and the sort order for this site. Choose **Split view** to open the searchable tool picker. Suggestions appear first, followed by favorites and the full catalog. Search by name, category or format. Use ↑ and ↓ to move through the results and Enter to open a tool. **Change tool** replaces the second panel. Panels stack on narrow screens.

Use **Close split**, the × beside the second tool, or Escape outside an editor to return to a single panel. Escape dismisses an open picker or search first. Closing the second panel preserves the first tool and clears unsaved work in the second. Drag the divider on desktop or focus it and press Left or Right. Double-click the divider to return to equal widths.

Select **+** above the tool to open another workspace tab. Switch tabs to return to earlier work, including open splits. Ordinary tool navigation replaces the active tool. Tabs live in the current page and close on reload. The expand icon hides the sidebar and top bar in focus mode.

Select **Workspace** in the sidebar or use the sliders icon above a tool. Save a named layout to reopen the current tool or pair at the chosen split width. Layouts exclude editor contents and live links. Adjust font size, wrap, indentation and line numbers for the shared editors. **Auto-save editor drafts** is off by default. When enabled, drafts are kept in this browser profile and restored on reopening an editor. Disabling saving stops future writes. **Clear saved drafts** removes stored drafts without changing the current editors.

Open the command palette with the command icon or **Ctrl + Shift + P** (**⌘ + Shift + P** on macOS). Search for a tool, switch views, format or clear the first input, or copy the current result. Available actions depend on the active tool.

Use the paper plane beside a result to send it to another tool. The picker suggests compatible tools and opens results alongside the original by default. Selecting a tool that is already open replaces its input. A transfer is a one-time copy. For a continuous connection, open a compatible pair such as JSON Formatter and JSON to Zod and choose **Live link**. This replaces the second input with the first result. **Unlink** keeps the latest value and makes the second editor editable again. Switching tools or tabs stops the link.

## Saving and shortcuts

- **Keep** (the bookmark on narrow panels) opens the snippet editor with the current result. Choose a name and select **Save to this browser** to store it locally. Use **Saved** to search by name or content, edit, copy, reopen or delete snippets and palettes. Use **Undo** to restore the last deletion before closing Saved.
- The optional copy history tracks the last 20 distinct results of up to 100,000 characters copied with Devkit’s Copy buttons in the current tab. It clears on reload or when disabled. Devkit never reads the system clipboard.
- **Saved → Enable offline access** downloads the built-in tools and reference data. The generated build supports this on localhost or HTTPS in browsers with service workers. External sites still need a connection.
- Press **?** to assign Alt + Shift + a letter to a tool. These bindings work outside form fields.
- Drop a file on the dashboard to choose a compatible tool, or drop multiple images for batch work.

## Catalog

| Category   | Tools                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Images     | Image Compressor, SVG Viewer, Image Resizer, Image Converter, Image Cropper, Favicon Generator, SVG Optimizer, Background Remover, Batch Image Processor, Image Comparison, Responsive Images, SVG to Component, Sprite Sheet Generator, EXIF Viewer & Remover, SVG Icon Library, Screenshot Diff, Watermark Editor, Aspect Ratio Calculator                                                    |
| Colors     | Color Picker, Palette Generator, Contrast Checker, Image to Palette, Color Converter, Tints & Shades, Color Mixer, Contrast Matrix                                                                                                                                                                                                                                                              |
| CSS        | Gradient Generator, Box Shadow, Border Radius, Fluid Typography, Grid Generator, Flexbox Playground, Cubic Bézier Editor, Animation Generator, Glassmorphism Generator, CSS Filter Playground, Clip-path Editor, Typography Scale, Design Token Generator, Button Playground, CSS Specificity Calculator, CSS Variable Inspector, Font Pairing Playground, CSS Transform, CSS Pattern Generator |
| Code       | Universal Pretty Printer, JSON Formatter, Markdown Editor, Code Formatter, Diff Checker, Regex Tester, HTML Preview, JSON Tree Explorer, JSON to TypeScript, HTML to JSX, Mock Data Generator, SQL Formatter, JSON Schema Validator, JSONPath Playground, JSON to Zod, i18n Translation Checker, JSON Patch Generator                                                                           |
| Text       | Case Converter, Word Counter, Lorem Ipsum, Slug Generator, Line Sorter, Find & Replace, HTML Entities, Markdown Table Builder                                                                                                                                                                                                                                                                   |
| Converters | Base64 Converter, File Converter, PX to REM, QR Code Generator, URL Encoder, Timestamp Converter, UUID Generator, File to Data URL, Font Converter, CSV Table Editor, JSON Lines Converter                                                                                                                                                                                                      |
| Browser    | Responsive Viewport, Browser Compatibility, HTTP Status Codes, MIME Types, URL Parser, User Agent Parser, Screen & Device Info, Keyboard Event Inspector, Cron Expression Builder, Package Size Analyzer, Number Formatter                                                                                                                                                                      |
| SEO & A11y | Open Graph Preview, Meta Tag Generator, Robots.txt Generator, Sitemap Generator, Color Blindness Simulator, ARIA Reference, Heading Analyzer, Accessibility Auditor                                                                                                                                                                                                                             |

## New tools

- **JSON Patch Generator** accepts two JSON documents. Edit or swap them to generate RFC 6902 operations. Object key order is ignored. Arrays are compared by index unless you choose to replace each changed array. Keep large IDs as strings to avoid losing precision.
- **JSON Lines Converter** reads one JSON value per line or a JSON array. Use **Convert back** to round trip the output. A blank line inside a file is invalid.
- **Markdown Table Builder** uses the first row as headers. Paste CSV or TSV, choose a delimiter and alignment, then send the result to Markdown Editor.
- **Color Mixer** blends colors in OKLab, sRGB or linear RGB. Select a swatch to sample the ramp. Send it to **Contrast Matrix** to check all pairs. Each row is the text color and each column is the background. The pass count uses each unordered pair once. Ratios are truncated to two decimals and thresholds use the unrounded value.
- **Aspect Ratio Calculator** scales by width or height. The CSS ratio is exact and pixel dimensions round to the nearest whole pixel.
- **CSS Transform** previews translation, rotation, scaling, skew and transform origin. **CSS Pattern Generator** generates a repeating background with adjustable colors and tile size.
- **Number Formatter** uses the browser’s Intl data. Change the locale, unit, currency, notation and maximum decimal places, then copy the value or JavaScript.

## Images and colors

Choose a file or drop it into the image workspace. Drag a crop selection to move it and use its bottom-right corner or the pixel fields to resize. Check output size before downloading. Lossless PNG can grow when re-encoded. JPG flattens transparency on white. WebP export and screen sampling depend on browser support.

Drag the divider in Image Compressor or Image Converter to compare pixels, or use the original and result buttons to see either version alone. For JPG and WebP, select **Target file size** in the compressor to fit a budget in KB. The compressor adjusts quality and keeps the dimensions fixed. If it cannot reach the target, it displays the actual size and a warning. Use Image Resizer to reduce the dimensions.

Image operations use a single raster frame. Animation and original metadata are not preserved. Canvas output is limited to 48 megapixels and 16,384 pixels per side. Browser memory limits can be lower. The favicon ZIP contains six PNG sizes.

Choose **AVIF** to encode a still image locally. In Image Compressor or Image Converter, **Auto** compares PNG, AVIF and available WebP and JPG encoders at the selected quality. Transparent inputs skip JPG. Download the smallest result or select **All formats ZIP** to compare the files yourself. AVIF and WebP also offer **Save ZIP** for browsers that prompt about those file types.

Image Resizer includes social presets for square and portrait posts, stories, Open Graph previews, thumbnails and banners. Presets crop from the center to fill the specified dimensions. Watermark Editor overlays text or a logo and exports a full-resolution PNG. Set the opacity and drag across the preview to position the mark.

Drop two screenshots into Screenshot Diff to compare pixels. Adjust the channel tolerance to hide minor variation. Pink indicates changed pixels, including differences in dimensions. The images align at the top left. Download the overlay as a PNG.

Use **Send to** on a processed image to pass the result to another tool. The adjacent panel icon opens the image alongside the source. Batch Image Processor creates a ZIP. Responsive Images adds HTML for the generated sizes. Background Remover clears pixels close to the selected color. Use the restore or erase brush to refine the cutout. Brush strokes can be undone or reset. Batch Image Processor accepts a filename pattern with {name}, {n} and {nnn} tokens. Select **Rename only** to preserve original file bytes or choose **Auto** to select the smallest export for each image.

SVG Icon Library searches bundled Lucide icons. Set size, stroke width, and color or use currentColor, then copy or save the SVG. See [third-party notices](../public/notices.txt) for attribution.

## CSS and audits

CSS Specificity Calculator ranks selectors by ID, class and type counts. It assumes matching rules in the same cascade context. CSS Variable Inspector reports references and declarations across the pasted stylesheet. Review multiple definitions in context, especially intentional theme overrides. Font Pairing Playground previews the bundled families and available system fonts and exports typography CSS.

Accessibility Auditor checks static markup for common naming, label, image, heading, ID, frame and tab-order issues. Test rendered contrast, keyboard navigation and assistive technology separately. Package Size Analyzer reads local build files and estimates transfer cost by measuring gzip size per file. Use the gzip budget to check the combined size.

Edit a swatch with the picker or enter a hex value. Lock colors to preserve them through regeneration. Undo and redo cover the last 30 palette changes. Export generated or extracted palettes as CSS variables, JSON or Tailwind v4 theme variables, or send them to Gradient Generator.

Use Contrast Checker for WCAG 2.2 text and interface thresholds. Select a target to try a suggested foreground color, then restore the previous text color if needed. Some backgrounds cannot reach the AAA target with any foreground.

## Code and data

Universal Pretty Printer detects JSON, XML, HTML, CSS, JavaScript, TypeScript, SQL, YAML and GraphQL. Choose the language manually for ambiguous input. Adjust indentation, select a SQL dialect, or choose Minify. Select the line and column in a JSON error to jump to the problem. **Undo clear** restores the last cleared editor contents until you enter new text. JSON also supports an expandable tree with search and copy actions for paths and values. Use Keep to store a result locally or Save to download a file.

In Diff Checker, enable **Ignore JSON key order** to compare objects regardless of key order or indentation. This also applies to objects inside arrays. Reordering array items still counts as a change. Both editors keep the original text. The setting starts off and is remembered in this browser.

Choose **Side by side** or **Unified** for the result. Both columns share one scroll area. Added, removed and modified counts refer to lines. The arrow buttons navigate groups of changed lines. **Changes only** hides matching lines. Ignore whitespace, case or blank lines individually. **Swap** exchanges editors and **Clear both** empties them.

Expand **JSON options** to ignore individual keys anywhere or specific paths such as `items.*.updatedAt`. Enable **Match arrays by ID** to compare object lists by a unique string or number property. The default field is `id`. Lists with no such field retain their order. Mixed or duplicate IDs in matched lists produce an error. The comparison keeps the original number tokens, including large IDs. JSON line numbers refer to the formatted comparison. Dropping a pair of JSON files opens choices for Diff Checker, schema validation or locale comparison.

JSON Schema Validator accepts a document and a schema with selectable draft 4, 7, 2019-09 or 2020-12. It evaluates locally without downloading references. JSONPath Playground supports RFC 9535 expressions and returns values or paths. JSON to Zod generates a schema and inferred TypeScript type. Review inferred types against the full API contract. i18n Translation Checker compares nested JSON locales and reports missing, extra, empty and type-mismatched entries and changed placeholders.

CSV Table Editor accepts CSV or TSV with a header. Edit headers and cells, add or remove rows and columns, sort, and filter. Exports follow the filtered display order and escape formula-like values for spreadsheet use.

HTML, Markdown and Responsive Viewport previews disable scripts and remote assets. Paste HTML and CSS or open a local HTML file in Responsive Viewport. The SVG viewer previews the document as an image. Saving source preserves the supplied markup, so review files before embedding them elsewhere. The regex tester runs in a worker with a two-second timeout and displays up to 1,000 matches.

File Converter supports JSON, YAML, CSV and TSV. Delimited data uses headers and reads cells as strings. Use flat objects for spreadsheet output and JSON or YAML for nested records. Base64 Converter handles UTF-8 text. Use File to Data URL for binary input.

Font Converter repackages single TTF, OTF, WOFF and WOFF2 fonts. It preserves the original outline type when extracting TTF or OTF.

Browser Compatibility searches a local snapshot of MDN browser compatibility data. Follow the linked MDN entry for caveats and the latest available support.

## External references

Resources opens the selected website in a new tab. Check browser support with Can I use, measure real-world performance with PageSpeed Insights, review accessibility with WAVE, optimize SVG output with SVGOMG and compare dependency costs with Bundlephobia. Devkit never forwards your editor contents or files to these services.
