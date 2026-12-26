import { latest, categoryKeys, categories, tools, resources, type Tool } from "~~/lib/catalog";

const pages: Record<string, string> = {
  all: "All tools",
  new: "New tools",
  favorites: "Favorites",
  recent: "Recently used",
  resources: "Resources",
  ...Object.fromEntries(categoryKeys.map((k) => [k, categories[k].name])),
};

export function usePreference<T>(key: string, initial: T) {
  const value = shallowRef(initial);

  onMounted(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("devkit-" + key) ?? "null");
      if (
        Array.isArray(initial)
          ? Array.isArray(parsed) && parsed.every((id) => tools.some((t) => t.id === id))
          : typeof parsed === typeof initial
      )
        value.value = parsed;
    } catch {
      /* Keep in memory if storage is unavailable. */
    }

    watch(value, (now) => {
      try {
        localStorage.setItem("devkit-" + key, JSON.stringify(now));
      } catch {
        /* Session only. */
      }
    });
  });

  return value;
}

function matches(text: string, query: string) {
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => text.toLowerCase().includes(word));
}

export function useLibrary(closeSplit: () => boolean, exitFocus: () => void) {
  const route = ref("all");

  const favorites = usePreference<string[]>("favorites", []);
  const recent = usePreference<string[]>("recent", []);
  const layout = usePreference("view", "grid");
  const sort = usePreference("sort", 0);
  const sortOptions = ["Popular", "Name (A–Z)", "Name (Z–A)", "Category"];
  const openSort = ref(false);
  const menu = ref(false);
  const query = ref("");
  const focusIndex = ref(-1);
  const input = ref<HTMLInputElement>();
  const sortRef = ref<HTMLElement>();
  const dialog = ref<HTMLDialogElement>();
  const content = ref<HTMLElement>();
  const shortcut = ref("Ctrl K");
  const active = computed(() => tools.find((t) => t.id === route.value.split("/")[0]));

  const page = computed(() => {
    const id = active.value ? route.value.split("/")[1] : route.value;
    return id && Object.hasOwn(pages, id) ? id : "all";
  });

  const backPage = computed(() => (page.value === "resources" ? "all" : page.value));
  const searching = computed(() => !!query.value.trim());
  const isResources = computed(() => page.value === "resources" && !searching.value);

  const list = computed(() => {
    const items = tools.filter((t) =>
      searching.value
        ? matches([t.title, t.description, t.keywords, categories[t.group].name].join(" "), query.value)
        : page.value === "new"
          ? latest.has(t.id)
          : page.value === "favorites"
            ? favorites.value.includes(t.id)
            : page.value === "recent"
              ? recent.value.includes(t.id)
              : page.value === "all" || page.value === t.group,
    );

    if (searching.value && !items.length && query.value.trim().length >= 3) {
      const q = query.value.trim().toLowerCase().replace(/\s/g, "");

      const score = (name: string) => {
        let i = 0,
          gaps = 0;

        for (const c of name.toLowerCase()) {
          if (c === q[i]) i++;
          else if (i > 0 && i < q.length) gaps++;
        }

        return i === q.length ? gaps : Infinity;
      };

      items.push(...tools.filter((t) => score(t.title) < Infinity).sort((a, b) => score(a.title) - score(b.title)));
    }

    if (page.value === "recent" && !searching.value)
      items.sort((a, b) => recent.value.indexOf(a.id) - recent.value.indexOf(b.id));
    else if (sort.value === 1 || sort.value === 2)
      items.sort((a, b) => (sort.value === 1 ? 1 : -1) * a.title.localeCompare(b.title, "en"));
    else if (sort.value === 3) items.sort((a, b) => categoryKeys.indexOf(a.group) - categoryKeys.indexOf(b.group));
    return items;
  });

  const links = computed(() =>
    resources.filter((item) => isResources.value || (searching.value && matches(item.join(" "), query.value))),
  );

  function toggleStar(t: Tool) {
    favorites.value = favorites.value.includes(t.id)
      ? favorites.value.filter((x) => x !== t.id)
      : [...favorites.value, t.id];
  }

  function clearSearch() {
    query.value = "";
    focusIndex.value = -1;
  }

  let lastList: { page: string; top: number } | undefined;

  function handleRoute() {
    const previous = active.value;
    if (!previous && !searching.value) lastList = { page: page.value, top: window.scrollY };
    route.value = location.hash.slice(1) || "all";
    clearSearch();
    menu.value = false;
    openSort.value = false;
    input.value?.blur();
    const top = previous && !active.value && lastList?.page === page.value ? lastList.top : 0;
    nextTick(() => window.scrollTo(0, top));
  }

  function go(dest: string) {
    if ((location.hash.slice(1) || "all") === dest) handleRoute();
    else location.hash = dest;
  }

  function keyHandler(e: KeyboardEvent) {
    if (document.querySelector("dialog[open]") || (e.target as HTMLElement)?.closest(".key-listener")) return;

    if (e.key === "Escape") {
      if (menu.value) {
        menu.value = false;
        return;
      }

      if (openSort.value) {
        openSort.value = false;
        return;
      }

      if (searching.value || document.activeElement === input.value) {
        clearSearch();
        input.value?.blur();
        return;
      }

      const target = e.target as HTMLElement;
      if (target?.closest(".bench input,.bench textarea,.bench select,[contenteditable]")) return;

      if (closeSplit()) {
        e.preventDefault();
        return;
      }

      if (target?.closest(".bench")) return;
      if (active.value) go(backPage.value);
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      menu.value = false;
      exitFocus();
      nextTick(() => input.value?.select());
      return;
    }

    if (
      (e.target as HTMLElement)?.closest("input,textarea,select,[contenteditable]") ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;

    if (e.key === "/") {
      e.preventDefault();
      menu.value = false;
      exitFocus();
      nextTick(() => input.value?.select());
    }

    if (e.key === "?") {
      e.preventDefault();
      dialog.value?.showModal();
    }
  }

  function outside(e: Event) {
    if (!sortRef.value?.contains(e.target as Node)) openSort.value = false;
  }

  function searchKey(e: KeyboardEvent) {
    const n = list.value.length + links.value.length;
    if (!searching.value || !n) return;

    if (e.key === "Enter") {
      e.preventDefault();
      const i = Math.max(focusIndex.value, 0);
      const tool = list.value[i];
      const link = links.value[i - list.value.length];
      if (tool) go(tool.id + "/" + backPage.value);
      else if (link) window.open(link[2], "_blank", "noopener,noreferrer");
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const i = focusIndex.value;
      focusIndex.value = e.key === "ArrowDown" ? (i + 1) % n : i <= 0 ? n - 1 : i - 1;
      content.value?.querySelectorAll(".tool-card,.link-card")[focusIndex.value]?.scrollIntoView({ block: "nearest" });
    }
  }

  watch(active, (t) => {
    if (t) recent.value = [t.id, ...recent.value.filter((id) => id !== t.id)].slice(0, 20);
  });

  watch([query, sort], () => {
    focusIndex.value = -1;
    if (query.value) window.scrollTo(0, 0);
  });

  onMounted(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) shortcut.value = "⌘ K";
    handleRoute();
    window.addEventListener("hashchange", handleRoute);
    window.addEventListener("keydown", keyHandler);
    document.addEventListener("pointerdown", outside);
  });

  onUnmounted(() => {
    window.removeEventListener("hashchange", handleRoute);
    window.removeEventListener("keydown", keyHandler);
    document.removeEventListener("pointerdown", outside);
  });

  return {
    favorites,
    layout,
    sort,
    sortOptions,
    openSort,
    menu,
    query,
    focusIndex,
    input,
    sortRef,
    dialog,
    content,
    shortcut,
    active,
    page,
    backPage,
    searching,
    isResources,
    list,
    links,
    pages,
    toggleStar,
    go,
    searchKey,
    clearSearch,
  };
}
