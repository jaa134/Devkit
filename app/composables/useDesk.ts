import { isToolId, toolsById } from "~~/lib/catalog";
import { textTargets } from "~~/lib/transfer";
import { message } from "~~/lib/browser";

export type Arrangement = { name: string; primary: string; secondary: string; ratio: number };
type Output = { text: string; file: string };
type Active = ComputedRef<string | undefined>;

export function createDesk(go: (dest: string) => void, primary: Active, partner: Ref<string>) {
  const tabs = ref<string[]>([]);
  const openTools = computed(() => toolsById(tabs.value));

  const ratio = ref(50),
    focus = ref(false),
    linked = ref(false);

  const pairs = new Map<string, { secondary: string; ratio: number }>();
  const dialog = ref<HTMLDialogElement>();
  const showing = ref(false);
  const mode = ref<"settings" | "tabs" | "actions">("actions");
  const fontSizes = [11, 12, 13, 14, 15, 16, 18, 20];
  const indentSizes = [2, 4];
  const fontSize = usePreference("editor-size", 13, (size) => typeof size === "number" && fontSizes.includes(size));
  const wrap = usePreference("editor-wrap", true);
  const numbers = usePreference("editor-numbers", false);
  const indent = usePreference("editor-indent", 2, (size) => typeof size === "number" && indentSizes.includes(size));
  const autosave = usePreference("editor-drafts", false);
  const notice = ref("");
  const layouts = ref<Arrangement[]>([]);
  const inputs = shallowReactive(new Map<string, Ref<string>>());
  const outputs = shallowReactive(new Map<string, Output>());
  const output = computed(() => outputs.get(primary.value || ""));
  const editor = computed(() => inputs.get(primary.value || ""));

  const compatible = computed(() => {
    const item = output.value;
    if (!item || !partner.value || !inputs.has(primary.value + "/" + partner.value)) return false;

    return (
      ["diff", "count", "case", "lines", "replace", "pretty"].includes(partner.value) ||
      textTargets(item.file, item.text).some((id) => id === partner.value)
    );
  });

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

  watch(partner, () => (linked.value = false), { flush: "sync" });

  watch([linked, output], () => {
    if (!linked.value) return;
    const target = inputs.get(primary.value + "/" + partner.value);
    if (target) target.value = output.value?.text || "";
  });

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

  function show(tab: typeof mode.value) {
    mode.value = tab;
    notice.value = "";
    showing.value = true;
    nextTick(() => dialog.value?.showModal());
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
    dialog.value?.close();

    if (layout.primary === primary.value) setPair(layout);
    else {
      applying = layout;
      open(layout.primary, true);
    }
  }

  const prefix = "devkit-draft/";

  function clearDrafts() {
    try {
      for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) localStorage.removeItem(key);
      notice.value = "Saved drafts cleared.";
    } catch (e) {
      notice.value = message(e);
    }
  }

  function key(e: KeyboardEvent) {
    if (document.querySelector("dialog[open]")) return;

    if (e.shiftKey && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
      e.preventDefault();
      show("actions");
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

    window.addEventListener("keydown", key);
  });

  onUnmounted(() => window.removeEventListener("keydown", key));

  return {
    openTools,
    open,
    close,
    ratio,
    focus,
    linked,
    compatible,
    mode,
    showing,
    dialog,
    show,
    fontSizes,
    indentSizes,
    fontSize,
    wrap,
    numbers,
    indent,
    autosave,
    notice,
    layouts,
    saveLayout,
    restore,
    clearDrafts,
    inputs,
    outputs,
    output,
    editor,
    prefix,
  };
}

export function useEditorState(model: Ref<string>, label: string) {
  const { desk, primary, partner } = useWorkspace();
  const { inputs, autosave, linked, notice } = desk;
  const { tab, id, secondary, key } = useToolPanel();
  const first = !inputs.has(key);
  if (first) inputs.set(key, model);
  const locked = computed(() => first && secondary && primary.value === tab && partner.value === id && linked.value);
  const storage = desk.prefix + key + "/" + label;

  onMounted(() => {
    if (autosave.value) {
      try {
        const stored = localStorage.getItem(storage);
        if (stored !== null) model.value = stored;
      } catch {
        notice.value = "Draft storage is unavailable.";
      }
    }

    watch([model, autosave], ([text, save]) => {
      if (!save || locked.value) return;

      try {
        localStorage.setItem(storage, text);
      } catch {
        notice.value = "Could not save this draft. Browser storage is full or unavailable.";
      }
    });
  });

  onBeforeUnmount(() => {
    if (inputs.get(key) === model) inputs.delete(key);
  });

  return locked;
}

export function usePublishedOutput(get: () => Output) {
  const { outputs } = useWorkspace().desk;
  const { tab, secondary } = useToolPanel();
  if (secondary) return;
  let latest: Output | undefined;

  watch(
    get,
    (item) => {
      if (outputs.has(tab) && outputs.get(tab) !== latest) return;
      latest = item;
      outputs.set(tab, item);
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    if (outputs.get(tab) === latest) outputs.delete(tab);
  });
}
