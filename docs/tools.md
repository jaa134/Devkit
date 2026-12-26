# Tool guide

[README](../README.md) · [Development](development.md) · [Catalog](../lib/catalog.ts)

Use **⌘ K** on macOS or **Ctrl K** on other platforms to search by tool name, file format or task. Arrow keys move through results and Enter opens the selected tool. Press **?** outside an editor for more shortcuts.

Select a star to add a favorite. The browser stores favorites, the last 20 tool IDs, the chosen view and the sort order for this site. Choose **Split view** to open the searchable tool picker. Suggestions appear first, followed by favorites and the full catalog. Search by name, category or format. Use ↑ and ↓ to move through the results and Enter to open a tool. **Change tool** replaces the second panel. Panels stack on narrow screens.

Use **Close split**, the × beside the second tool, or Escape outside an editor to return to a single panel. Escape dismisses an open picker or search first. Closing the second panel preserves the first tool and clears unsaved work in the second.

Use the paper plane beside a result to send it to another tool. The picker suggests compatible tools and opens results alongside the original by default. Selecting a tool that is already open replaces its input. Only the input is transferred. Later edits are independent.

## Saving and shortcuts

- **Keep** opens the snippet editor with the current result. Choose a name and select **Save to this browser** to store it locally. Use **Saved** to search by name or content, edit, copy, reopen or delete snippets and palettes. Use **Undo** to restore the last deletion before closing Saved.
- The optional copy history tracks the last 20 distinct results of up to 100,000 characters copied with Devkit’s Copy buttons in the current tab. It clears on reload or when disabled. Devkit never reads the system clipboard.
- **Saved → Enable offline access** downloads the built-in tools and reference data. The generated build supports this on localhost or HTTPS in browsers with service workers. External sites still need a connection.
- Press **?** to assign Alt + Shift + a letter to a tool. These bindings work outside form fields.
- Drop a file on the dashboard to choose a compatible tool, or drop multiple images for batch work.

## Catalog

| Category   | Tools                                                                                                                                                                                                                                                                        |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Images     | Image Compressor, SVG Viewer, Image Resizer, Image Converter, Image Cropper, Favicon Generator, SVG Optimizer, Background Remover, Batch Image Processor, Image Comparison, Responsive Images, SVG to Component, Sprite Sheet Generator, EXIF Viewer & Remover               |
| Colors     | Color Picker, Palette Generator, Contrast Checker, Image to Palette, Color Converter, Tints & Shades                                                                                                                                                                         |
| CSS        | Gradient Generator, Box Shadow, Border Radius, Fluid Typography, Grid Generator, Flexbox Playground, Cubic Bézier Editor, Animation Generator, Glassmorphism Generator, CSS Filter Playground, Clip-path Editor, Typography Scale, Design Token Generator, Button Playground |
| Code       | Universal Pretty Printer, JSON Formatter, Markdown Editor, Code Formatter, Diff Checker, Regex Tester, HTML Preview, JSON Tree Explorer, JSON to TypeScript, HTML to JSX, Mock Data Generator, SQL Formatter                                                                 |
| Text       | Case Converter, Word Counter, Lorem Ipsum, Slug Generator, Line Sorter, Find & Replace, HTML Entities                                                                                                                                                                        |
| Converters | Base64 Converter, File Converter, PX to REM, QR Code Generator, URL Encoder, Timestamp Converter, UUID Generator, File to Data URL, Font Converter                                                                                                                           |
| Browser    | Responsive Viewport, Browser Compatibility, HTTP Status Codes, MIME Types, URL Parser, User Agent Parser, Screen & Device Info, Keyboard Event Inspector, Cron Expression Builder                                                                                            |
| SEO & A11y | Open Graph Preview, Meta Tag Generator, Robots.txt Generator, Sitemap Generator, Color Blindness Simulator, ARIA Reference, Heading Analyzer                                                                                                                                 |

## Images and colors

Choose a file or drop it into the image workspace. Drag a crop selection to move it and use its bottom-right corner or the pixel fields to resize. Check output size before downloading. Lossless PNG can grow when re-encoded. JPG flattens transparency on white. WebP export and screen sampling depend on browser support.

Drag the divider in Image Compressor or Image Converter to compare pixels, or use the original and result buttons to see either version alone. For JPG and WebP, select **Target file size** in the compressor to fit a budget in KB. The compressor adjusts quality and keeps the dimensions fixed. If it cannot reach the target, it displays the actual size and a warning. Use Image Resizer to reduce the dimensions.

Image operations use a single raster frame. Animation and original metadata are not preserved. Canvas output is limited to 48 megapixels and 16,384 pixels per side. Browser memory limits can be lower. The favicon ZIP contains six PNG sizes.

Use **Send to** on a processed image to pass the result to another tool. The adjacent panel icon opens the image alongside the source. Batch Image Processor creates a ZIP. Responsive Images adds HTML for the generated sizes. Background Remover clears pixels close to the selected color, including matching pixels inside the subject. Use it on solid backgrounds.

Edit a swatch with the picker or enter a hex value. Lock colors to preserve them through regeneration. Undo and redo cover the last 30 palette changes. Export generated or extracted palettes as CSS variables, JSON or Tailwind v4 theme variables, or send them to Gradient Generator.

Use Contrast Checker for WCAG 2.2 text and interface thresholds. Select a target to try a suggested foreground color, then restore the previous text color if needed. Some backgrounds cannot reach the AAA target with any foreground.

## Code and data

Universal Pretty Printer detects JSON, XML, HTML, CSS, JavaScript, TypeScript, SQL, YAML and GraphQL. Choose the language manually for ambiguous input. Adjust indentation, select a SQL dialect, or choose Minify. Select the line and column in a JSON error to jump to the problem. **Undo clear** restores the last cleared editor contents until you enter new text. JSON also supports an expandable tree with search and copy actions for paths and values. Use Keep to store a result locally or Save to download a file.

In Diff Checker, enable **Ignore JSON key order** to compare objects regardless of key order or indentation. This also applies to objects inside arrays. Reordering array items still counts as a change. Both editors keep the original text. The setting starts off and is remembered in this browser.

HTML, Markdown and Responsive Viewport previews disable scripts and remote assets. Paste HTML and CSS or open a local HTML file in Responsive Viewport. The SVG viewer previews the document as an image. Saving source preserves the supplied markup, so review files before embedding them elsewhere. The regex tester runs in a worker with a two-second timeout and displays up to 1,000 matches.

File Converter supports JSON, YAML, CSV and TSV. Delimited data uses headers and reads cells as strings. Use flat objects for spreadsheet output and JSON or YAML for nested records. Base64 Converter handles UTF-8 text. Use File to Data URL for binary input.

Font Converter repackages single TTF, OTF, WOFF and WOFF2 fonts. It preserves the original outline type when extracting TTF or OTF.

Browser Compatibility searches a local snapshot of MDN browser compatibility data. Follow the linked MDN entry for caveats and the latest available support.

## External references

Resources opens the selected website in a new tab. Check browser support with Can I use, measure real-world performance with PageSpeed Insights, review accessibility with WAVE, optimize SVG output with SVGOMG and compare dependency costs with Bundlephobia. Devkit never forwards your editor contents or files to these services.
