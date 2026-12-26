# Tool guide

[README](../README.md) · [Development](development.md) · [Catalog](../lib/catalog.ts)

Use **⌘ K** on macOS or **Ctrl K** on other platforms to search by tool name, file format or task. Arrow keys move through results and Enter opens the selected tool. Press **?** outside an editor for more shortcuts.

Select a star to add a favorite. The browser stores favorites, the last 20 tool IDs, the chosen view and the sort order for this site. Working files and editor contents stay in memory and clear when you leave a tool. Save your output before switching tools.

| Category   | Tools                                                                                                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Images     | Image Compressor, Image Resizer, Image Cropper, Image Converter, SVG Viewer, Favicon Generator                                     |
| Colors     | Color Picker, Palette Generator, Contrast Checker, Image to Palette, Color Converter, Tints & Shades                               |
| CSS        | Gradient Generator, Box Shadow, Border Radius, Fluid Typography, Grid Generator, Flexbox Playground                                |
| Code       | JSON Formatter, Markdown Editor, Code Formatter, Diff Checker, Regex Tester, HTML Preview                                          |
| Text       | Case Converter, Word Counter, Lorem Ipsum, Slug Generator, Line Sorter, Find & Replace, HTML Entities                              |
| Converters | Base64 Converter, File Converter, PX to REM, QR Code Generator, URL Encoder, Timestamp Converter, UUID Generator, File to Data URL |

## Images and colors

Choose a file or drop it into the image workspace. Drag a crop selection to move it and use its bottom-right corner or the pixel fields to resize. Check output size before downloading. Lossless PNG can grow when re-encoded. JPG flattens transparency on white. WebP export and screen sampling depend on browser support.

Image operations use a single raster frame. Animation and original metadata are not preserved. Canvas output is limited to 48 megapixels and 16,384 pixels per side. Browser memory limits can be lower. The favicon ZIP contains six PNG sizes.

Select a swatch to change it. Lock swatches to keep those colors when generating a new palette. Use the contrast checker for WCAG 2.2 text and interface thresholds.

## Code and data

HTML and Markdown previews disable scripts and remote assets. The SVG viewer previews the document as an image. Saving source preserves the supplied markup, so review files before embedding them elsewhere. The regex tester runs in a worker with a two-second timeout and displays up to 1,000 matches.

File Converter supports JSON, YAML, CSV and TSV. Delimited data uses headers and reads cells as strings. Use flat objects for spreadsheet output and JSON or YAML for nested records. Base64 Converter handles UTF-8 text. Use File to Data URL for binary input.

## External references

Resources opens the selected website in a new tab. Check browser support with Can I use, measure real-world performance with PageSpeed Insights, review accessibility with WAVE, optimize SVG output with SVGOMG and compare dependency costs with Bundlephobia. Devkit never forwards your editor contents or files to these services.
