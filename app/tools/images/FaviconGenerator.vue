<script setup lang="ts">
  import { Download } from "@lucide/vue";
  import { iconPack } from "~~/lib/images/canvas";
  import { message, download, readableSize } from "~~/lib/shared/files";
  import { useImageSource } from "./useImageSource";

  const image = useImageSource();
  const output = shallowRef<Blob>();

  watch(
    () => image.source,
    async (img, _, cleanup) => {
      output.value = undefined;
      if (!img) return;
      let stale = false;

      cleanup(() => {
        stale = true;
      });

      try {
        const archive = await iconPack(img);
        if (!stale) output.value = archive;
      } catch (e) {
        if (!stale) image.error = message(e);
      }
    },
  );

  function save() {
    if (!output.value || !image.file) return;
    download(output.value, image.file.name.replace(/\.[^.]+$/, "") + "-favicon.zip");
  }
</script>

<template>
  <ImageWorkspace :image="image">
    <h3>PNG icon set</h3>
    <p class="note">
      Download six square PNGs at 16, 32, 48, 180, 192, and 512 pixels. Non-square images get transparent padding.
    </p>
    <div class="row">
      <button
        class="btn primary"
        :disabled="!output"
        @click="save"
      >
        <Download :size="16" />Download ZIP
      </button>
    </div>
    <p
      v-if="output"
      class="note"
    >
      {{ readableSize(output.size) }}
    </p>
  </ImageWorkspace>
</template>
