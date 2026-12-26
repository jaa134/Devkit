<script setup lang="ts">
  import { decodeImage, message } from "~~/lib/shared/files";

  const { id } = useToolPanel();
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
</script>

<template>
  <div class="stack">
    <MediaInput
      :files="files"
      :error="error"
      multiple
      comparing
      @select="open"
    />
    <template v-if="photos[0] && photos[1]">
      <PixelDiff
        v-if="id === 'pixeldiff'"
        :before="photos[0]"
        :after="photos[1]"
      />
      <ImageCompare
        v-else
        :before="photos[0].src"
        :after="photos[1].src"
        left="Before"
        right="After"
      />
      <button
        class="btn"
        @click="photos = [...photos].reverse()"
      >
        Swap images
      </button>
    </template>
  </div>
</template>
