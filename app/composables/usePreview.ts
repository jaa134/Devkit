import type { WatchSource } from "vue";
import { message } from "~~/lib/shared/files";

interface PreviewOptions {
  dependencies?: WatchSource[];
  delay?: number;
  dispose?: (value: string) => void;
}

// Debounce edits and discard async results when the input or options have changed.
export function usePreview(input: Ref<string>, render: () => string | Promise<string>, options: PreviewOptions = {}) {
  const error = ref("");
  const result = ref("");
  const busy = ref(false);

  watch(
    [input, ...(options.dependencies ?? [])],
    (_, __, cleanup) => {
      error.value = "";
      result.value = "";
      busy.value = !!input.value;
      if (!input.value) return;
      let stale = false;

      const timer = setTimeout(async () => {
        try {
          const next = await render();
          if (stale) options.dispose?.(next);
          else result.value = next;
        } catch (e) {
          if (!stale) error.value = message(e);
        } finally {
          if (!stale) busy.value = false;
        }
      }, options.delay ?? 60);

      cleanup(() => {
        stale = true;
        clearTimeout(timer);
        if (result.value) options.dispose?.(result.value);
      });
    },
    { immediate: true },
  );

  return { error, result, busy };
}
