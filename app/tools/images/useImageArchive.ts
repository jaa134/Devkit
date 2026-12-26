import { bundle, type ArchiveOptions } from "~~/lib/images/media";
import { message } from "~~/lib/shared/files";

export function useImageArchive(settings: () => ArchiveOptions) {
  const options = computed(settings);
  const files = shallowRef<File[]>([]);
  const archive = shallowRef<Awaited<ReturnType<typeof bundle>>>();
  const busy = ref(false);
  const error = ref("");
  const progress = ref(0);
  let generation = 0;

  onUnmounted(() => {
    generation++;
  });

  function open(items: File[]) {
    generation++;
    error.value = "";
    archive.value = undefined;
    progress.value = 0;
    files.value = options.value.mode === "responsive" ? items.slice(0, 1) : items;
  }

  useIncoming(open);

  watch(options, () => {
    archive.value = undefined;
    error.value = "";
  });

  async function generate() {
    const current = options.value;
    const size = current.mode === "responsive" ? 1 : current.size;
    const columns = current.mode === "sprite" ? current.columns : 1;

    if (
      !Number.isInteger(size) ||
      size < 1 ||
      size > 16384 ||
      !Number.isInteger(columns) ||
      columns < 1 ||
      columns > 100
    ) {
      error.value = "Use a positive integer size and 1–100 columns.";
      return;
    }

    const token = generation;
    error.value = "";
    busy.value = true;
    progress.value = 0;
    archive.value = undefined;

    try {
      const result = await bundle(files.value, current, (n) => (progress.value = n));
      if (token === generation) archive.value = result;
    } catch (e) {
      error.value = message(e);
    } finally {
      busy.value = false;
    }
  }

  return { files, archive, busy, progress, error, open, generate };
}
