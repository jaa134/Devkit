# Design audit

[Tool guide](tools.md) · [Audit script](../scripts/audit-design.ts) · [Development](development.md)

## Results

The baseline was the 91-tool library at `92c98f8`. The first two columns compare those same tools. Each number counts workspaces whose lower edge fit on screen at first load, measured from the top of the page. Local file tools used the same representative files in both runs. A tall editor may still scroll internally.

| Window in CSS pixels                | Before, 91 tools | Refined, 91 tools | Full library, 100 tools |
| ----------------------------------- | ---------------: | ----------------: | ----------------------: |
| Desktop 1366 × 820                  |               84 |                86 |                      93 |
| Phone 390 × 844                     |               38 |                70 |                      75 |
| Small phone 320 × 740               |               11 |                41 |                      43 |
| Equal split 1152 × 820              |               45 |                64 |                      69 |
| Narrowest second panel at 960 × 800 |                — |                51 |                      54 |

Median lower edge on the phone moved from 881 to 745 pixels for the comparable tools. The scrollable workspaces that remain include detailed previews and long generated code. Keeping these legible takes priority over fitting every control on one screen.

## Findings and changes

- **Keyboard access.** HTTP Status Codes, MIME Types, Responsive Viewport, Typography Scale, SVG Icon Library and Open Graph Preview had scroll regions that could not reliably receive keyboard focus. The tables, specimens and generated code now accept keyboard focus. Axe reported no violations for the WCAG 2.0 and 2.1 A and AA rule tags on the final desktop and phone samples.
- **Control size.** At least one visible control measured below 24 CSS pixels in 38 of the original tools. The final scan found none. It measures the control box, including ranges, checkboxes, buttons and disclosure summaries. The metric does not consider surrounding label hit areas or spacing exceptions.
- **Space and hierarchy.** The phone toolbar uses one row in single-tool mode. Titles and controls share one surface. Output actions keep Copy visible. Color ramps, file details, icon grids and paired editors adapt to the width available inside each pane. Keyboard and pointer resizing reserve 300 pixels per pane.
- **Layout.** Across 500 tool and viewport combinations and another 38 empty file states the scan found no page or panel overflow, clipped button labels or visible error messages. Individual code areas and tables can intentionally scroll.

## Repeat the audit

Use Node 24. Install dependencies, build the site and start the preview as described in the [README](../README.md). From a second terminal run the following command in the project folder.

```sh
node --import tsx scripts/audit-design.ts
```

The default URL is [the local preview](http://127.0.0.1:4386/). Set `DEVKIT_URL` to audit another local build. Output goes to `test-results/design` or to the directory supplied as the first argument. Set `NO_SHOTS=1` to skip screenshots. Each JSON record includes the tool ID, mode, dimensions, control measurements, overflow, errors and any automated findings. The script exits with a failure when a measured guard fails.

The Chromium scan uses initial values and 19 local file examples. It does not establish WCAG conformance or test every input, zoom level or screen reader. Repeat keyboard workflows with VoiceOver or NVDA, check touch interactions on a real phone, and try unusually long data and file names before release. The normal browser tests exercise core workflows in Chromium, Firefox and mobile WebKit.
