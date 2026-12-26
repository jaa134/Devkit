import type { Snippet } from "./useWorkspaceStorage";

export function useWorkspaceSnippets(items: Ref<Snippet[]>, historyEnabled: Ref<boolean>) {
  const dialog = ref<HTMLDialogElement>();
  const history = ref<string[]>([]);
  const title = ref("");
  const body = ref("");
  const editing = ref<Snippet>();
  const fileName = ref<string>();
  const search = ref("");
  const removed = ref<{ item: Snippet; index: number }>();

  watch(historyEnabled, (enabled) => {
    if (!enabled) history.value = [];
  });

  function remember(text: string) {
    if (historyEnabled.value && text.length <= 100000)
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
    else items.value.unshift(item);
    draft();
    search.value = "";
  }

  function remove(item: Snippet) {
    const index = items.value.indexOf(item);
    if (index < 0) return;
    removed.value = { item, index };
    if (item === editing.value) draft();
    items.value.splice(index, 1);
  }

  function undoRemove() {
    if (!removed.value) return;
    const { index, item } = removed.value;
    items.value.splice(index, 0, item);
    removed.value = undefined;
  }

  return {
    history,
    dialog,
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
