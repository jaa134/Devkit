import { limit, cropFor } from "~~/lib/images/canvas";
import type { ImageSource } from "~/composables/useImageSource";

export function useImageDimensions(image: ImageSource, cropping: boolean) {
  const { w, h } = toRefs(image);
  const lock = ref(true);
  const preset = ref("");
  const aspect = ref(0);
  const bounds = ref({ width: 1, height: 1, x: 0, y: 0 });

  function reset() {
    preset.value = "";

    bounds.value = cropping ? cropFor(w.value, h.value, aspect.value) : { width: w.value, height: h.value, x: 0, y: 0 };
  }

  watch(
    () => image.source,
    () => {
      aspect.value = 0;
      reset();
    },
  );

  function resize(key: "width" | "height", value: number) {
    preset.value = "";
    const rect = bounds.value;
    const ratio = cropping ? aspect.value : lock.value ? w.value / h.value : 0;
    const maxWidth = cropping ? w.value - rect.x : 16384;
    const maxHeight = cropping ? h.value - rect.y : 16384;

    if (key === "width") {
      rect.width = limit(value, ratio ? Math.min(maxWidth, Math.floor(maxHeight * ratio)) : maxWidth);
      if (ratio) rect.height = limit(rect.width / ratio, maxHeight);
    } else {
      rect.height = limit(value, ratio ? Math.min(maxHeight, Math.floor(maxWidth / ratio)) : maxHeight);
      if (ratio) rect.width = limit(rect.height * ratio, maxWidth);
    }
  }

  function dimension(key: "width" | "height" | "x" | "y", e: Event) {
    const input = e.target as HTMLInputElement;
    // Keep valid edits through an asynchronous preview refresh, even before blur.
    if (e.type === "input" && (!input.validity.valid || !Number.isFinite(input.valueAsNumber))) return;

    const rect = bounds.value;
    if (key === "x" || key === "y")
      rect[key] = limit(input.valueAsNumber, key === "x" ? w.value - rect.width : h.value - rect.height, 0);
    else resize(key, input.valueAsNumber);
    if (e.type === "change") input.value = String(rect[key]);
  }

  return { cropping, bounds, aspect, lock, preset, reset, resize, dimension, w, h };
}
