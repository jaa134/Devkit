import type { InjectionKey } from "vue";
import { isToolId, type Tool, type ToolId } from "~~/lib/catalog";
import { parseLibraryRoute, libraryResults, sortOptions, type LibraryPage } from "~~/lib/catalog/library";

function isToolList(value: unknown): value is ToolId[] {
  return Array.isArray(value) && value.every(isToolId);
}

function createLibrary(closeSplit: () => boolean, exitFocus: () => void) {
  const route = shallowRef(parseLibraryRoute("all"));
  const favorites = usePreference<ToolId[]>("favorites", [], isToolList);
  const recent = usePreference<ToolId[]>("recent", [], isToolList);
  const layout = usePreference("view", "grid", (value) => value === "grid" || value === "list");

  const sort = usePreference(
    "sort",
    0,
    (value) => typeof value === "number" && Number.isInteger(value) && value >= 0 && value < sortOptions.length,
  );

  const openSort = ref(false);
  const menu = ref(false);
  const query = ref("");
  const focusIndex = ref(-1);
  const input = ref<HTMLInputElement>();
  const sortRef = ref<HTMLElement>();
  const dialog = ref<HTMLDialogElement>();
  const content = ref<HTMLElement>();
  const shortcut = ref("Ctrl K");
  const active = computed(() => route.value.active);
  const page = computed(() => route.value.page);
  const backPage = computed(() => (page.value === "resources" ? "all" : page.value));
  const searching = computed(() => !!query.value.trim());
  const isResources = computed(() => page.value === "resources" && !searching.value);

  const results = computed(() =>
    libraryResults({
      page: page.value,
      query: query.value,
      sort: sort.value,
      favorites: favorites.value,
      recent: recent.value,
    }),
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

  let lastList: { page: LibraryPage; top: number } | undefined;

  function handleRoute() {
    const previous = active.value;
    if (!previous && !searching.value) lastList = { page: page.value, top: window.scrollY };
    route.value = parseLibraryRoute(location.hash.slice(1));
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

  function focusSearch() {
    menu.value = false;
    exitFocus();
    nextTick(() => input.value?.select());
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
      focusSearch();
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
      focusSearch();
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
    const { list, links } = results.value;
    const n = list.length + links.length;
    if (!searching.value || !n) return;

    if (e.key === "Enter") {
      e.preventDefault();
      const i = Math.max(focusIndex.value, 0);
      const tool = list[i];
      const link = links[i - list.length];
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
    results,
    toggleStar,
    go,
    searchKey,
    clearSearch,
  };
}

const libraryKey: InjectionKey<ReturnType<typeof createLibrary>> = Symbol("library");

export function installLibrary(closeSplit: () => boolean, exitFocus: () => void) {
  const library = createLibrary(closeSplit, exitFocus);
  provide(libraryKey, library);
  return library;
}

export function useLibrary() {
  const library = inject(libraryKey);
  if (!library) throw new Error("Library controls require installLibrary in the app shell.");
  return library;
}
