<script setup lang="ts">
  import { message } from "~~/lib/shared/files";
  import { usePixelPreview } from "./usePixelPreview";
  import { useImageSource } from "./useImageSource";

  const image = useImageSource();
  const { source, file, error } = toRefs(image);
  const files = computed(() => (file.value ? [file.value] : []));

  function open(items: File[]) {
    if (items[0]) image.open(items[0]);
  }

  const { stage, output } = usePixelPreview(image);
  const metadata = ref("");

  watch(file, async (next, _, cleanup) => {
    metadata.value = "";
    if (!next) return;
    let stale = false;

    cleanup(() => {
      stale = true;
    });

    try {
      const { parse } = await import("exifr");
      const result = await parse(next, { tiff: true, gps: true, exif: true, iptc: true, xmp: true });
      if (!stale) metadata.value = result ? JSON.stringify(result, null, 2) : "No readable metadata found.";
    } catch (e) {
      if (!stale) error.value = message(e);
    }
  });
</script>

<template>
  <div class="stack">
    <MediaInput
      :files="files"
      :error="error"
      @select="open"
    />
    <div
      v-if="source && file"
      class="split"
    >
      <div class="stack">
        <OutputBox
          :text="metadata"
          title="Metadata"
          small
        />
        <p class="note">The PNG copy re-encodes the visible pixels, omitting the original photo metadata.</p>
        <PngDownload
          :file="file"
          :output="output"
        />
      </div>
      <div class="stage checkers">
        <canvas ref="stage" />
      </div>
    </div>
  </div>
</template>
