import { Contrast, Grid2X2, PaintBucket, Paintbrush, Pipette, Rainbow, SunMedium, SwatchBook } from "@lucide/vue";
import { toolsFor } from "./categories";

const tool = toolsFor("colors");

export const colors = [
  tool(
    "picker",
    "Color Picker",
    "Pick colors and copy HEX, RGB, or HSL values.",
    Pipette,
    "eyedropper image screen sample",
  ),
  tool(
    "palette",
    "Palette Generator",
    "Create and customize color palettes.",
    SwatchBook,
    "color scheme harmony complementary",
  ),
  tool(
    "contrast",
    "Contrast Checker",
    "Check color contrast against WCAG standards.",
    Contrast,
    "accessibility a11y aa aaa",
  ),
  tool("extract", "Image to Palette", "Extract dominant colors from an image.", PaintBucket, "color swatches photo"),
  tool(
    "color",
    "Color Converter",
    "Translate CSS colors to HEX, RGB, HSL, and OKLCH.",
    Rainbow,
    "alpha rgba oklab hwb",
  ),
  tool(
    "tints",
    "Tints & Shades",
    "Build a light-to-dark scale from one color.",
    SunMedium,
    "tonal monochrome tailwind",
  ),
  tool(
    "mixer",
    "Color Mixer",
    "Blend two colors and export the intermediate shades.",
    Paintbrush,
    "oklab interpolate blend ramp rgb",
  ),
  tool(
    "matrix",
    "Contrast Matrix",
    "Check every color pairing in a palette against WCAG.",
    Grid2X2,
    "accessibility aa aaa text",
  ),
];
