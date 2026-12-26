import type { InjectionKey } from "vue";
import { tools } from "~~/lib/catalog";

type Delivery = { id: string; files: File[] };
type Snippet = { title: string; body: string };
type SavedData = { items: Snippet[]; bindings: Record<string, string>; history: boolean };

function createWorkspace(go: (dest: string) => void) {
  const delivery = shallowRef<Delivery>();
  const dialog = ref<HTMLDialogElement>();
  const saved = ref<SavedData>({ items: [], bindings: {}, history: false });
  const history = ref<string[]>([]);
  const error = ref("");
  const title = ref("");
  const body = ref("");
  const drag = ref(false);
  const pending = shallowRef<File[]>([]);

  const choices = computed(() => {
    const files = pending.value;
    const ext = files[0]?.name.split(".").pop()?.toLowerCase() || "";

    const list =
      files.length > 1
        ? ["batch", "compare", "sprite"]
        : ext === "svg"
          ? ["optimize", "component", "svg", "convert", "resize"]
          : /^(woff2?|ttf|otf)$/.test(ext)
            ? ["font"]
            : files[0]?.type.startsWith("image/")
              ? [
                  "compress",
                  "resize",
                  "crop",
                  "convert",
                  "batch",
                  "responsive",
                  "remove",
                  "extract",
                  "exif",
                  "vision",
                  "filter",
                  "favicon",
                ]
              : ext === "json"
                ? ["pretty", "tree", "types", "json", "file"]
                : /^(csv|tsv|ya?ml)$/.test(ext)
                  ? ["file", "pretty"]
                  : ext === "html"
                    ? ["viewport", "jsx", "pretty", "headings", "html"]
                    : ext === "md"
                      ? ["markdown"]
                      : ["pretty", "count", "case"];

    return [...list, "data"].map((id) => tools.find((t) => t.id === id)!);
  });

  function send(id: string, files: File[]) {
    pending.value = [];
    delivery.value = { id, files };
    go(id + "/all");
  }

  function remember(text: string) {
    if (saved.value.history && text.length <= 100000)
      history.value = [text, ...history.value.filter((t) => t !== text)].slice(0, 20);
  }

  function saveAs(name: string, text: string) {
    title.value = name;
    body.value = text;
    dialog.value?.showModal();
  }

  function store() {
    if (!title.value.trim() || !body.value) return;
    saved.value.items.unshift({ title: title.value.trim(), body: body.value });
    title.value = "";
    body.value = "";
  }

  function over(e: DragEvent) {
    if (!e.dataTransfer?.types.includes("Files")) return;
    e.preventDefault();
    drag.value = !(e.target as Element)?.closest(".drop");
  }

  function leave(e: DragEvent) {
    if (!e.relatedTarget) drag.value = false;
  }

  function dropped(e: DragEvent) {
    drag.value = false;
    if (!e.dataTransfer?.files.length) return;
    e.preventDefault();
    if ((e.target as Element)?.closest(".drop")) return;
    pending.value = [...e.dataTransfer.files];
  }

  function key(e: KeyboardEvent) {
    if (e.key === "Escape" && pending.value.length) {
      pending.value = [];
      e.stopImmediatePropagation();
      return;
    }

    if (
      !e.altKey ||
      !e.shiftKey ||
      document.querySelector("dialog[open]") ||
      (e.target as Element)?.closest("input,textarea,select")
    )
      return;
    const id = saved.value.bindings[e.code.replace("Key", "")];

    if (id) {
      e.preventDefault();
      go(id + "/all");
    }
  }

  onMounted(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("devkit-workspace") || "null");
      if (stored && Array.isArray(stored.items) && stored.bindings) saved.value = stored;
    } catch {
      /* Keep this session in memory. */
    }

    watch(
      saved,
      (s) => {
        if (!s.history) history.value = [];

        try {
          localStorage.setItem("devkit-workspace", JSON.stringify(s));
          error.value = "";
        } catch {
          error.value = "Browser storage is full or unavailable. Changes are held in memory only.";
        }
      },
      { deep: true },
    );

    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", dropped);
    window.addEventListener("keydown", key, true);
  });

  onUnmounted(() => {
    window.removeEventListener("dragover", over);
    window.removeEventListener("dragleave", leave);
    window.removeEventListener("drop", dropped);
    window.removeEventListener("keydown", key, true);
  });

  return {
    delivery,
    send,
    pending,
    choices,
    saved,
    history,
    title,
    body,
    store,
    saveAs,
    remember,
    drag,
    error,
    dialog,
  };
}

const workspaceKey: InjectionKey<ReturnType<typeof createWorkspace>> = Symbol("workspace");
const panelKey: InjectionKey<boolean> = Symbol("secondary");

export function installWorkspace(go: (dest: string) => void) {
  const shared = createWorkspace(go);
  provide(workspaceKey, shared);
  return shared;
}

export function useWorkspace() {
  return inject(workspaceKey)!;
}

export function markPanel(secondary: boolean) {
  provide(panelKey, secondary);
}

export function useIncoming(run: (files: File[]) => unknown) {
  const shared = useWorkspace();
  if (inject(panelKey, false)) return;
  const id = inject<string>("tool-id");

  watch(
    shared.delivery,
    (value) => {
      if (value?.id && value.id === id) {
        shared.delivery.value = undefined;
        run(value.files);
      }
    },
    { immediate: true },
  );
}
