import { textTargets } from "~~/lib/shared/transfer";
import { message } from "~~/lib/shared/files";

type Output = { text: string; file: string };
const prefix = "devkit-draft/";

export function useWorkspaceEditors(
  primary: ComputedRef<string | undefined>,
  partner: Ref<string>,
  notice: Ref<string>,
) {
  const linked = ref(false);
  const fontSizes = [11, 12, 13, 14, 15, 16, 18, 20];
  const indentSizes = [2, 4];
  const fontSize = usePreference("editor-size", 13, (size) => typeof size === "number" && fontSizes.includes(size));
  const wrap = usePreference("editor-wrap", true);
  const numbers = usePreference("editor-numbers", false);
  const indent = usePreference("editor-indent", 2, (size) => typeof size === "number" && indentSizes.includes(size));
  const autosave = usePreference("editor-drafts", false);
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

  watch(partner, () => (linked.value = false), { flush: "sync" });

  watch([linked, output], () => {
    if (!linked.value) return;
    const target = inputs.get(primary.value + "/" + partner.value);
    if (target) target.value = output.value?.text || "";
  });

  function clearDrafts() {
    try {
      for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) localStorage.removeItem(key);
      notice.value = "Saved drafts cleared.";
    } catch (e) {
      notice.value = message(e);
    }
  }

  return {
    fontSizes,
    indentSizes,
    fontSize,
    wrap,
    numbers,
    indent,
    autosave,
    clearDrafts,
    inputs,
    outputs,
    editor,
    output,
    linked,
    compatible,
  };
}

export function useEditorState(model: Ref<string>, label: string) {
  const { editors, primary, partner, notice } = useWorkspace();
  const { inputs, autosave, linked } = editors;
  const { tab, id, secondary, key } = useToolPanel();
  const first = !inputs.has(key);
  if (first) inputs.set(key, model);
  const locked = computed(() => first && secondary && primary.value === tab && partner.value === id && linked.value);
  const storage = prefix + key + "/" + label;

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
  const { outputs } = useWorkspace().editors;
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
