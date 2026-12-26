export type Snippet = { title: string; body: string; file?: string };
type SavedData = { items: Snippet[]; bindings: Record<string, string>; history: boolean };

const storageKey = "devkit-workspace";

export function useWorkspaceStorage() {
  const saved = reactive<SavedData>({ items: [], bindings: {}, history: false });
  const error = ref("");

  onMounted(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "null");

      if (stored && Array.isArray(stored.items) && stored.bindings) {
        saved.items = stored.items;
        saved.bindings = stored.bindings;
        saved.history = stored.history === true;
      }
    } catch {
      /* Keep this session in memory. */
    }

    watch(saved, (data) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(data));
        error.value = "";
      } catch {
        error.value = "Browser storage is full or unavailable. Changes are held in memory only.";
      }
    });
  });

  const { items, bindings, history: historyEnabled } = toRefs(saved);
  return { items, bindings, historyEnabled, error };
}
