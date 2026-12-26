import { categories, categoryKeys, latest, resources, toolById, tools, type Category, type Tool } from "./catalog";

const sections = {
  all: "All tools",
  new: "New tools",
  favorites: "Favorites",
  recent: "Recently used",
  resources: "Resources",
};

export type LibraryPage = keyof typeof sections | Category;

type SortOption = { label: string; compare?: (a: Tool, b: Tool) => number };

// Existing preferences store the position of the selected option.
export const sortOptions: readonly SortOption[] = [
  { label: "Popular" },
  { label: "Name (A–Z)", compare: (a, b) => a.title.localeCompare(b.title, "en") },
  { label: "Name (Z–A)", compare: (a, b) => b.title.localeCompare(a.title, "en") },
  { label: "Category", compare: (a, b) => categoryKeys.indexOf(a.group) - categoryKeys.indexOf(b.group) },
];

function isSection(value: string): value is keyof typeof sections {
  return Object.hasOwn(sections, value);
}

export function parseLibraryRoute(route: string) {
  const [id = "", origin] = route.split("/");
  const active = toolById(id);
  const section = active ? (origin ?? "all") : route;
  const page: LibraryPage = isSection(section) ? section : (categoryKeys.find((key) => key === section) ?? "all");
  return { active, page };
}

export function pageTitle(page: LibraryPage) {
  return isSection(page) ? sections[page] : categories[page].name;
}

type LibraryOptions = {
  page: LibraryPage;
  favorites: readonly string[];
  recent: readonly string[];
  query: string;
  sort: number;
};

function matches(words: string[], text: string) {
  const content = text.toLowerCase();
  return words.every((word) => content.includes(word));
}

// Only use subsequence matching if no title, description or keyword matched all words.
function fuzzyResults(words: string[]) {
  const term = words.join("");

  return tools
    .flatMap((tool) => {
      let matched = 0;
      let gaps = 0;

      for (const letter of tool.title.toLowerCase()) {
        if (letter === term[matched]) matched++;
        else if (matched > 0) gaps++;
        if (matched === term.length) return [{ tool, gaps }];
      }

      return [];
    })
    .sort((a, b) => a.gaps - b.gaps)
    .map((match) => match.tool);
}

function belongsToPage(tool: Tool, { page, favorites, recent }: LibraryOptions) {
  switch (page) {
    case "all":
      return true;
    case "new":
      return latest.has(tool.id);
    case "favorites":
      return favorites.includes(tool.id);
    case "recent":
      return recent.includes(tool.id);
    default:
      return tool.group === page;
  }
}

export function libraryResults(options: LibraryOptions) {
  const { page, sort, recent } = options;
  const compare = sortOptions[sort]?.compare;
  const query = options.query.trim().toLowerCase();
  const words = query.split(/\s+/);

  let list = tools.filter((tool) =>
    query
      ? matches(words, [tool.title, tool.description, tool.keywords, categories[tool.group].name].join(" "))
      : belongsToPage(tool, options),
  );

  if (!list.length && query.length >= 3) list = fuzzyResults(words);
  if (page === "recent" && !query) list.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
  else if (compare) list.sort(compare);

  const links = resources.filter((item) => (query ? matches(words, item.join(" ")) : page === "resources"));
  return { list, links };
}
