import type { InjectionKey } from "vue";

function createWorkspace(go: (dest: string) => void, active: () => string | undefined) {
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

  const storage = useWorkspaceStorage();
  const snippets = useWorkspaceSnippets(storage.items, storage.historyEnabled);

  const transfers = useWorkspaceTransfers({
    go,
    primary,
    partner,
    linked: editors.linked,
    closeSaved: () => snippets.dialog.value?.close(),
  });

  const drag = useWorkspaceDrop(transfers.openFiles);

  useWorkspaceShortcuts({
    go,
    bindings: storage.bindings,
    commands: () => show("actions"),
    cancelTransfer: transfers.cancel,
  });

  return { primary, partner, notice, mode, show, tabs, editors, storage, snippets, transfers, drag };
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
