import { isToolId, toolsById } from "~~/lib/catalog";

export type Arrangement = { name: string; primary: string; secondary: string; ratio: number };

export function useWorkspaceTabs(
  go: (dest: string) => void,
  primary: ComputedRef<string | undefined>,
  partner: Ref<string>,
  notice: Ref<string>,
  linked: Ref<boolean>,
) {
  const tabs = ref<string[]>([]);
  const openTools = computed(() => toolsById(tabs.value));

  const ratio = ref(50);
  const focus = ref(false);

  const pairs = new Map<string, { secondary: string; ratio: number }>();
  const layouts = ref<Arrangement[]>([]);
  let adding = false;
  let applying: Arrangement | undefined;

  function setPair(pair?: { secondary: string; ratio: number }) {
    linked.value = false;
    partner.value = pair?.secondary || "";
    ratio.value = pair?.ratio ?? 50;
  }

  watch(
    primary,
    (id, prev) => {
      if (prev && tabs.value.includes(prev)) pairs.set(prev, { secondary: partner.value, ratio: ratio.value });

      if (!id) {
        focus.value = false;

        if (tabs.value.length === 1) {
          tabs.value = [];
          pairs.clear();
        }
      } else if (!tabs.value.includes(id)) {
        const index = prev ? tabs.value.indexOf(prev) : -1;
        if (!adding && index >= 0) {
          tabs.value.splice(index, 1, id);
          pairs.delete(prev!);
        } else tabs.value.push(id);
      }

      setPair(id ? (applying ?? pairs.get(id)) : undefined);
      adding = false;
      applying = undefined;
      notice.value = "";
    },
    { flush: "sync" },
  );

  function open(id: string, newTab = false) {
    if (primary.value === id) return;
    adding = newTab;
    go(id);
  }

  function close(id: string) {
    const i = tabs.value.indexOf(id);
    if (i < 0) return;
    tabs.value.splice(i, 1);
    pairs.delete(id);
    if (primary.value === id) go(tabs.value[i] || tabs.value.at(-1) || "all");
  }

  function saveLayout(name: string) {
    if (!primary.value || !name.trim()) return;

    layouts.value = [
      { name: name.trim(), primary: primary.value, secondary: partner.value, ratio: ratio.value },
      ...layouts.value.filter((l) => l.name !== name.trim()),
    ];

    notice.value = "Layout saved.";
  }

  function restore(layout: Arrangement) {
    if (layout.primary === primary.value) setPair(layout);
    else {
      applying = layout;
      open(layout.primary, true);
    }
  }

  onMounted(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("devkit-layouts") || "[]");
      if (Array.isArray(stored))
        layouts.value = stored.filter(
          (l) =>
            l &&
            typeof l.name === "string" &&
            isToolId(l.primary) &&
            (!l.secondary || isToolId(l.secondary)) &&
            l.primary !== l.secondary &&
            l.ratio >= 30 &&
            l.ratio <= 70,
        );
    } catch {
      /* Use memory when storage is unavailable. */
    }

    watch(
      layouts,
      (items) => {
        try {
          localStorage.setItem("devkit-layouts", JSON.stringify(items));
        } catch {
          notice.value = "Browser storage is unavailable. This layout is only in memory.";
        }
      },
      { deep: true },
    );
  });

  return { openTools, open, close, ratio, focus, layouts, saveLayout, restore };
}
