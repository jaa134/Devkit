import { decodeImage, message } from "~~/lib/shared/files";

export function useImagePair() {
  const files = shallowRef<File[]>([]);
  const photos = shallowRef<HTMLImageElement[]>([]);
  const error = ref("");
  let generation = 0;

  function release() {
    for (const image of photos.value) URL.revokeObjectURL(image.src);
    photos.value = [];
  }

  onUnmounted(() => {
    generation++;
    release();
  });

  async function open(items: File[]) {
    const token = ++generation;
    error.value = "";
    const chosen = items.slice(0, 2);
    files.value = chosen;
    release();
    const images: HTMLImageElement[] = [];

    try {
      for (const file of chosen) images.push(await decodeImage(file));

      if (token !== generation) {
        for (const image of images) URL.revokeObjectURL(image.src);
        return;
      }

      photos.value = images;
    } catch (e) {
      if (!photos.value.length) for (const image of images) URL.revokeObjectURL(image.src);
      if (token === generation) error.value = message(e);
    }
  }

  useIncoming(open);
  return { files, photos, error, open };
}
