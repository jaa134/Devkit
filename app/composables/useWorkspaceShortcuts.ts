interface Shortcuts {
  go: (dest: string) => void;
  bindings: ComputedRef<Record<string, string>>;
  commands: () => void;
  cancelTransfer: () => boolean;
}

export function useWorkspaceShortcuts({ go, bindings, commands, cancelTransfer }: Shortcuts) {
  function key(e: KeyboardEvent) {
    if (
      e.shiftKey &&
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === "p" &&
      !document.querySelector("dialog[open]")
    ) {
      e.preventDefault();
      commands();
      return;
    }

    if (e.key === "Escape" && cancelTransfer()) {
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
    const id = bindings.value[e.code.replace("Key", "")];

    if (id) {
      e.preventDefault();
      go(id + "/all");
    }
  }

  onMounted(() => window.addEventListener("keydown", key, true));
  onUnmounted(() => window.removeEventListener("keydown", key, true));
}
