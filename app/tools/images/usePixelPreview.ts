import type { WatchSource } from "vue";
import { canvasFor, encode } from "~~/lib/images/canvas";
import { message } from "~~/lib/shared/files";
import type { ImageSource } from "./useImageSource";

export function usePixelPreview(
  image: ImageSource,
  options: {
    dependencies?: WatchSource[];
    render?: (ctx: CanvasRenderingContext2D, img: HTMLImageElement) => void;
    drawing?: () => boolean;
  } = {},
) {
  const { source, error } = toRefs(image);
  const output = shallowRef<Blob>();
  const stage = ref<HTMLCanvasElement>();

  watch(
    [source, ...(options.dependencies ?? [])],
    (_, __, cleanup) => {
      const img = source.value;
      output.value = undefined;
      if (!img) return;
      let stale = false;

      const timer = setTimeout(async () => {
        try {
          const ctx = canvasFor(img.naturalWidth, img.naturalHeight);
          const { width, height } = ctx.canvas;
          ctx.drawImage(img, 0, 0);
          options.render?.(ctx, img);

          if (stage.value) {
            stage.value.width = width;
            stage.value.height = height;
            stage.value.getContext("2d")?.drawImage(ctx.canvas, 0, 0);
          }

          const blob = await encode(ctx.canvas);
          if (!stale && !options.drawing?.()) output.value = blob;
        } catch (e) {
          if (!stale) error.value = message(e);
        }
      }, 120);

      cleanup(() => {
        clearTimeout(timer);
        stale = true;
      });
    },
    { flush: "post" },
  );

  return { output, stage };
}
