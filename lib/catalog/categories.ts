import {
  Accessibility,
  ArrowLeftRight,
  CodeXml,
  Globe,
  Image,
  type LucideIcon,
  Palette,
  PanelsTopLeft,
  Type,
} from "@lucide/vue";

export const categories = {
  images: { name: "Images", icon: Image, color: "violet" },
  colors: { name: "Colors", icon: Palette, color: "pink" },
  css: { name: "CSS", icon: PanelsTopLeft, color: "teal" },
  code: { name: "Code", icon: CodeXml, color: "blue" },
  text: { name: "Text", icon: Type, color: "amber" },
  converters: { name: "Converters", icon: ArrowLeftRight, color: "orange" },
  browser: { name: "Browser", icon: Globe, color: "blue" },
  seo: { name: "SEO & A11y", icon: Accessibility, color: "teal" },
} as const;

export type Category = keyof typeof categories;
export const categoryKeys = Object.keys(categories) as Category[];

export function toolsFor(group: Category) {
  return function tool<I extends string>(
    id: I,
    title: string,
    description: string,
    icon: LucideIcon,
    keywords = "",
    color: string = categories[group].color,
  ) {
    return { id, group, title, description, icon, keywords, color };
  };
}
