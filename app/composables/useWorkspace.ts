import type { InjectionKey } from "vue";
import { toolsById } from "~~/lib/catalog";
import { fileTargets, textTargets } from "~~/lib/shared/transfer";

type Delivery = { id: string; files: File[]; secondary: boolean };
type Snippet = { title: string; body: string; file?: string };
type SavedData = { items: Snippet[]; bindings: Record<string, string>; history: boolean };

function createWorkspace(go: (dest: string) => void, active: () => string | undefined) {
  const delivery = shallowRef<Delivery>();
  const dialog = ref<HTMLDialogElement>();
  const saved = ref<SavedData>({ items: [], bindings: {}, history: false });
  const history = ref<string[]>([]);
  const error = ref("");
  const title = ref("");
  const body = ref("");
  const drag = ref(false);
  const partner = ref("");
  const primary = computed(active);
  const notice = ref("");
  const mode = ref<"settings" | "tabs" | "actions">();
  const editors = useWorkspaceEditors(primary, partner, notice);
  const tabs = useWorkspaceTabs(go, primary, partner, notice, editors.linked);

  function show(next: NonNullable<typeof mode.value>) {
    notice.value = "";
    mode.value = next;
  }

  const pending = shallowRef<{ files: File[]; origin?: string; text?: string }>();
  const alongside = ref(false);
  const editing = ref<Snippet>();
  const fileName = ref<string>();
  const search = ref("");
  const removed = ref<{ item: Snippet; index: number }>();

  const choices = computed(() => {
    const entry = pending.value;
    if (!entry) return [];
    const ids = entry.text === undefined ? fileTargets(entry.files) : textTargets(entry.files[0]!.name, entry.text);
    return toolsById(ids.filter((id) => id !== entry.origin));
  });

  function routeText(text: string, name = "snippet.txt", origin?: string) {
    dialog.value?.close();
    alongside.value = !!primary.value;

    const file = new File([text], name, {
      type: /^\s*(?:<\?xml[^>]*>\s*)?<svg\b/i.test(text) ? "image/svg+xml" : "text/plain",
    });

    pending.value = { files: [file], origin, text };
  }

  function send(id: string, files: File[], side = false) {
    pending.value = undefined;
    const secondary = !!primary.value && id !== primary.value && side;
    editors.linked.value = false;
    delivery.value = { id, files, secondary };
    if (secondary) partner.value = id;
    else if (id !== primary.value) go(id + "/all");
  }

  function receive(id: string) {
    if (!pending.value) return;
    send(id, pending.value.files, alongside.value || id === partner.value);
  }

  function remember(text: string) {
    if (saved.value.history && text.length <= 100000)
      history.value = [text, ...history.value.filter((t) => t !== text)].slice(0, 20);
  }

  function draft(item?: Snippet) {
    editing.value = item;
    title.value = item?.title ?? "";
    body.value = item?.body ?? "";
    fileName.value = item?.file;
  }

  function saveAs(name: string, text: string, file?: string) {
    draft();
    title.value = name;
    body.value = text;
    fileName.value = file;
    dialog.value?.showModal();
  }

  function store() {
    if (!title.value.trim() || !body.value) return;
    const item = { title: title.value.trim(), body: body.value, file: fileName.value };
    if (editing.value) Object.assign(editing.value, item);
    else saved.value.items.unshift(item);
    draft();
    search.value = "";
  }

  function remove(item: Snippet) {
    const index = saved.value.items.indexOf(item);
    if (index < 0) return;
    removed.value = { item, index };
    if (item === editing.value) draft();
    saved.value.items.splice(index, 1);
  }

  function undoRemove() {
    if (!removed.value) return;
    const { index, item } = removed.value;
    saved.value.items.splice(index, 0, item);
    removed.value = undefined;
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
    if (document.querySelector("dialog[open]")) return;
    alongside.value = false;
    pending.value = { files: [...e.dataTransfer.files] };
  }

  function key(e: KeyboardEvent) {
    if (
      e.shiftKey &&
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === "p" &&
      !document.querySelector("dialog[open]")
    ) {
      e.preventDefault();
      show("actions");
      return;
    }

    if (e.key === "Escape" && pending.value) {
      pending.value = undefined;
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
    notice,
    mode,
    show,
    tabs,
    editors,
    delivery,
    partner,
    primary,
    alongside,
    editing,
    draft,
    removed,
    remove,
    undoRemove,
    search,
    receive,
    routeText,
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

export function installWorkspace(go: (dest: string) => void, active: () => string | undefined) {
  const shared = createWorkspace(go, active);
  provide(workspaceKey, shared);
  return shared;
}

export function useWorkspace() {
  const workspace = inject(workspaceKey);
  if (!workspace) throw new Error("Workspace controls require installWorkspace in the app shell.");
  return workspace;
}

export function useIncoming(run: (files: File[]) => unknown) {
  const shared = useWorkspace();
  const { id, tab, secondary } = useToolPanel();

  watch(
    shared.delivery,
    (value) => {
      if (
        value?.id &&
        value.id === id &&
        secondary === value.secondary &&
        (!secondary || tab === shared.primary.value)
      ) {
        shared.delivery.value = undefined;
        run(value.files);
      }
    },
    { immediate: true },
  );
}
