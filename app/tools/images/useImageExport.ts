import { canvasFor, encode, cover, smallestImage, fitImage } from "~~/lib/images/canvas";
import { message } from "~~/lib/shared/files";
import type { ImageSource } from "./useImageSource";
import type { useImageDimensions } from "./useImageDimensions";

export type ImageExport = ReturnType<typeof useImageExport>;

export function useImageExport(
  image: ImageSource,
  id: "compress" | "convert" | "resize" | "crop",
  dimensions?: ReturnType<typeof useImageDimensions>,
) {
  const { w, h, source, file, error } = toRefs(image);
  const bounds = computed(() => dimensions?.bounds.value ?? { x: 0, y: 0, width: w.value, height: h.value });
  const output = shallowRef<Blob>();
  const preview = ref("");
  const format = ref("png");
  const canWebp = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp");
  const quality = ref(80);
  const compare = id === "compress" || id === "convert";
  const mode = ref("quality");
  const target = ref(100);
  const resultQuality = ref<number>();

  const budgeted = computed(
    () => id === "compress" && mode.value === "size" && format.value !== "png" && format.value !== "auto",
  );

  const choices = shallowRef<Blob[]>([]);

  const change = computed(() =>
    output.value && file.value ? Math.round(100 * (1 - output.value.size / file.value.size)) : 0,
  );

  let version = 0;
  let timer: ReturnType<typeof setTimeout>;

  function clearOutput() {
    version++;
    clearTimeout(timer);
    output.value = undefined;
    choices.value = [];
    resultQuality.value = undefined;
    if (preview.value) URL.revokeObjectURL(preview.value);
    preview.value = "";
  }

  watch(file, (next) => {
    if (!next) return;
    const lossy = canWebp ? "webp" : "jpeg";
    if (id === "compress") format.value = lossy;
    else if (id === "convert") format.value = next.type === "image/png" ? lossy : "png";
    else format.value = next.type === "image/jpeg" ? "jpeg" : "png";
    target.value = Math.max(1, Math.floor((next.size * 0.75) / 1024));
  });

  function render() {
    const img = source.value;
    if (!img) return;
    clearOutput();
    error.value = "";
    const current = version;

    timer = setTimeout(async () => {
      try {
        const { width, height, x, y } = bounds.value;
        let result: Blob;

        const ctx = canvasFor(width, height);

        if (format.value === "jpeg") {
          ctx.fillStyle = "white";
          ctx.fillRect(0, 0, width, height);
        }

        const src = dimensions?.preset.value
          ? cover(w.value, h.value, width, height)
          : { x, y, width: id === "crop" ? width : w.value, height: id === "crop" ? height : h.value };

        ctx.drawImage(img, src.x, src.y, src.width, src.height, 0, 0, width, height);

        if (format.value === "auto") {
          const encoded = await smallestImage(ctx.canvas, quality.value);
          if (current !== version) return;
          choices.value = encoded;
          result = encoded[0]!;
        } else if (budgeted.value) {
          const type = format.value;

          const option = await fitImage(
            target.value * 1024,
            (q) => encode(ctx.canvas, type, q),
            () => version === current,
          );

          if (!option || current !== version) return;
          result = option.blob;
          resultQuality.value = option.quality;
        } else result = await encode(ctx.canvas, format.value, quality.value);
        if (current !== version) return;
        output.value = result;
        preview.value = URL.createObjectURL(result);
      } catch (e) {
        if (current === version) error.value = message(e);
      }
    }, 110);
  }

  watch([source, bounds, format, quality, budgeted, target], render, { deep: true });
  onUnmounted(clearOutput);

  return reactive({
    id,
    format,
    quality,
    canWebp,
    compare,
    mode,
    target,
    budgeted,
    resultQuality,
    bounds,
    choices,
    output,
    preview,
    change,
  });
}
