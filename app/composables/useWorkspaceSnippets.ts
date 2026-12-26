type Snippet = { title: string; body: string; file?: string };
type SavedData = { items: Snippet[]; bindings: Record<string, string>; history: boolean };

export function useWorkspaceSnippets() {
  const dialog = ref<HTMLDialogElement>();
  const saved = ref<SavedData>({ items: [], bindings: {}, history: false });
  const history = ref<string[]>([]);
  const error = ref("");
  const title = ref("");
  const body = ref("");
  const editing = ref<Snippet>();
  const fileName = ref<string>();
  const search = ref("");
  const removed = ref<{ item: Snippet; index: number }>();
  const bindings = computed(() => saved.value.bindings);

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
  });

  return {
    saved,
    bindings,
    history,
    dialog,
    error,
    title,
    body,
    editing,
    search,
    removed,
    remember,
    draft,
    saveAs,
    store,
    remove,
    undoRemove,
  };
}
