import { decodeImage, message } from "~~/lib/shared/files";

export type ImageSource = ReturnType<typeof useImageSource>;

export function useImageSource() {
  const source = shallowRef<HTMLImageElement>();
  const file = shallowRef<File>();
  const error = ref("");
  const w = computed(() => source.value?.naturalWidth || 1);
  const h = computed(() => source.value?.naturalHeight || 1);
  let loading = 0;

  async function open(next: File) {
    const current = ++loading;
    error.value = "";

    try {
      const img = await decodeImage(next);

      if (current !== loading) {
        URL.revokeObjectURL(img.src);
        return;
      }

      if (source.value) URL.revokeObjectURL(source.value.src);
      source.value = img;
      file.value = next;
    } catch (e) {
      if (current === loading) error.value = message(e);
    }
  }

  onUnmounted(() => {
    loading++;
    if (source.value) URL.revokeObjectURL(source.value.src);
  });

  useIncoming((files) => open(files[0]!));
  return reactive({ source, file, error, w, h, open });
}
