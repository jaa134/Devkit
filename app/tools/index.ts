import { defineAsyncComponent, type Component } from "vue";
import type { ToolId } from "~~/lib/catalog";

// Tools with the same controls can share a view. Each panel still mounts its own instance.
const ImageEncoder = defineAsyncComponent(() => import("./images/ImageEncoder.vue"));
const ImageArchive = defineAsyncComponent(() => import("./images/ImageArchive.vue"));
const ImageComparison = defineAsyncComponent(() => import("./images/ImageComparison.vue"));
const PrettyPrinter = defineAsyncComponent(() => import("./code/PrettyPrinter.vue"));
const JsonWorkbench = defineAsyncComponent(() => import("./code/JsonWorkbench.vue"));
const RecordConverter = defineAsyncComponent(() => import("./code/RecordConverter.vue"));
const ComponentGenerator = defineAsyncComponent(() => import("./code/ComponentGenerator.vue"));
const TextUtilities = defineAsyncComponent(() => import("./text/TextUtilities.vue"));
const TextEncoderDecoder = defineAsyncComponent(() => import("./converters/TextEncoderDecoder.vue"));
const MetaTags = defineAsyncComponent(() => import("./seo/MetaTags.vue"));

export const toolViews = {
  compress: ImageEncoder,
  resize: defineAsyncComponent(() => import("./images/ImageResizer.vue")),
  convert: ImageEncoder,
  crop: defineAsyncComponent(() => import("./images/ImageCropper.vue")),
  favicon: defineAsyncComponent(() => import("./images/FaviconGenerator.vue")),
  extract: defineAsyncComponent(() => import("./images/ImagePalette.vue")),
  remove: defineAsyncComponent(() => import("./images/BackgroundRemover.vue")),
  batch: ImageArchive,
  compare: ImageComparison,
  pixeldiff: ImageComparison,
  responsive: ImageArchive,
  sprite: ImageArchive,
  exif: defineAsyncComponent(() => import("./images/MetadataViewer.vue")),
  vision: defineAsyncComponent(() => import("./images/VisionSimulator.vue")),
  filter: defineAsyncComponent(() => import("./images/ImageFilters.vue")),
  icons: defineAsyncComponent(() => import("./images/IconLibrary.vue")),
  watermark: defineAsyncComponent(() => import("./images/WatermarkEditor.vue")),

  picker: defineAsyncComponent(() => import("./colors/ColorPicker.vue")),
  palette: defineAsyncComponent(() => import("./colors/PaletteGenerator.vue")),
  contrast: defineAsyncComponent(() => import("./colors/ContrastChecker.vue")),
  color: defineAsyncComponent(() => import("./colors/ColorConverter.vue")),
  tints: defineAsyncComponent(() => import("./colors/TintsAndShades.vue")),
  mixer: defineAsyncComponent(() => import("./colors/ColorMixer.vue")),
  matrix: defineAsyncComponent(() => import("./colors/ContrastMatrix.vue")),

  gradient: defineAsyncComponent(() => import("./css/GradientBuilder.vue")),
  shadow: defineAsyncComponent(() => import("./css/ShadowBuilder.vue")),
  radius: defineAsyncComponent(() => import("./css/BorderRadius.vue")),
  clamp: defineAsyncComponent(() => import("./css/FluidTypography.vue")),
  grid: defineAsyncComponent(() => import("./css/GridBuilder.vue")),
  flex: defineAsyncComponent(() => import("./css/FlexboxBuilder.vue")),
  bezier: defineAsyncComponent(() => import("./css/BezierEditor.vue")),
  animation: defineAsyncComponent(() => import("./css/AnimationBuilder.vue")),
  glass: defineAsyncComponent(() => import("./css/GlassEffect.vue")),
  clip: defineAsyncComponent(() => import("./css/ClipPathEditor.vue")),
  scale: defineAsyncComponent(() => import("./css/TypeScale.vue")),
  tokens: defineAsyncComponent(() => import("./css/DesignTokens.vue")),
  button: defineAsyncComponent(() => import("./css/ButtonBuilder.vue")),
  ratio: defineAsyncComponent(() => import("./css/AspectRatio.vue")),
  transform: defineAsyncComponent(() => import("./css/TransformBuilder.vue")),
  pattern: defineAsyncComponent(() => import("./css/PatternBuilder.vue")),
  fonts: defineAsyncComponent(() => import("./css/FontPairing.vue")),

  json: defineAsyncComponent(() => import("./code/JsonFormatter.vue")),
  markdown: defineAsyncComponent(() => import("./code/MarkdownEditor.vue")),
  format: defineAsyncComponent(() => import("./code/CodeFormatter.vue")),
  regex: defineAsyncComponent(() => import("./code/RegexTester.vue")),
  html: defineAsyncComponent(() => import("./code/HtmlPreview.vue")),
  svg: defineAsyncComponent(() => import("./code/SvgViewer.vue")),
  pretty: PrettyPrinter,
  sql: PrettyPrinter,
  types: PrettyPrinter,
  tree: PrettyPrinter,
  schema: JsonWorkbench,
  jsonpath: JsonWorkbench,
  zod: JsonWorkbench,
  i18n: JsonWorkbench,
  patch: RecordConverter,
  jsonlines: RecordConverter,
  tablemd: RecordConverter,
  jsx: ComponentGenerator,
  optimize: defineAsyncComponent(() => import("./code/SvgOptimizer.vue")),
  component: ComponentGenerator,
  mock: defineAsyncComponent(() => import("./code/MockDataGenerator.vue")),
  specificity: defineAsyncComponent(() => import("./code/SelectorSpecificity.vue")),
  variables: defineAsyncComponent(() => import("./code/CssVariables.vue")),
  audit: defineAsyncComponent(() => import("./code/HtmlAudit.vue")),
  diff: defineAsyncComponent(() => import("./code/DiffChecker.vue")),

  case: TextUtilities,
  count: TextUtilities,
  lorem: TextUtilities,
  slug: TextUtilities,
  lines: TextUtilities,
  replace: TextUtilities,
  entities: TextUtilities,

  base64: TextEncoderDecoder,
  file: defineAsyncComponent(() => import("./converters/FileConverter.vue")),
  units: defineAsyncComponent(() => import("./converters/UnitConverter.vue")),
  qr: defineAsyncComponent(() => import("./converters/QrGenerator.vue")),
  url: TextEncoderDecoder,
  time: defineAsyncComponent(() => import("./converters/TimestampConverter.vue")),
  uuid: defineAsyncComponent(() => import("./converters/UuidGenerator.vue")),
  data: defineAsyncComponent(() => import("./converters/DataUrlEncoder.vue")),
  csv: defineAsyncComponent(() => import("./converters/CsvEditor.vue")),
  font: defineAsyncComponent(() => import("./converters/FontConverter.vue")),

  viewport: defineAsyncComponent(() => import("./browser/ResponsiveViewport.vue")),
  support: defineAsyncComponent(() => import("./browser/BrowserCompatibility.vue")),
  http: defineAsyncComponent(() => import("./browser/HttpStatusCodes.vue")),
  mime: defineAsyncComponent(() => import("./browser/MimeTypes.vue")),
  parseurl: defineAsyncComponent(() => import("./browser/UrlParser.vue")),
  agent: defineAsyncComponent(() => import("./browser/UserAgentParser.vue")),
  device: defineAsyncComponent(() => import("./browser/DeviceInfo.vue")),
  keyboard: defineAsyncComponent(() => import("./browser/KeyboardInspector.vue")),
  cron: defineAsyncComponent(() => import("./browser/CronBuilder.vue")),
  bundle: defineAsyncComponent(() => import("./browser/SizeAnalyzer.vue")),
  intl: defineAsyncComponent(() => import("./browser/NumberFormatter.vue")),

  og: MetaTags,
  meta: MetaTags,
  robots: defineAsyncComponent(() => import("./seo/RobotsBuilder.vue")),
  sitemap: defineAsyncComponent(() => import("./seo/SitemapBuilder.vue")),
  headings: defineAsyncComponent(() => import("./seo/HeadingOutline.vue")),
  aria: defineAsyncComponent(() => import("./seo/AriaReference.vue")),
} satisfies Record<ToolId, Component>;
