import { message } from "~~/lib/browser";

// Keep large documents out of the input event. Dispose of the previous preview on every edit.
export function usePreview(
  input: Ref<string>,
  render: () => string,
  options: { dispose?: (value: string) => void; watch?: Ref<number> } = {},
) {
  const error = ref("");
  const result = ref("");

  watch(
    [input, () => options.watch?.value],
    ([value], _, cleanup) => {
      error.value = "";
      result.value = "";
      if (!value) return;

      const timer = setTimeout(() => {
        try {
          result.value = render();
        } catch (e) {
          error.value = message(e);
        }
      }, 60);

      cleanup(() => {
        clearTimeout(timer);
        if (result.value) options.dispose?.(result.value);
      });
    },
    { immediate: true },
  );

  return { error, result };
}
