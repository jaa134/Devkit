export function useWorkspaceDrop(openFiles: (files: File[]) => void) {
  const drag = ref(false);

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
    openFiles([...e.dataTransfer.files]);
  }

  onMounted(() => {
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", dropped);
  });

  onUnmounted(() => {
    window.removeEventListener("dragover", over);
    window.removeEventListener("dragleave", leave);
    window.removeEventListener("drop", dropped);
  });

  return drag;
}
