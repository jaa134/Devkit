<script setup lang="ts">
  import { useImageArchive } from "./useImageArchive";
  import type { ExportFormat } from "~~/lib/images/media";

  const format = ref<ExportFormat>("jpeg");
  const quality = ref(82);
  const list = ref("320, 640, 960, 1280, 1920");

  const { files, archive, busy, progress, error, open, generate } = useImageArchive(() => ({
    mode: "responsive",
    list: list.value,
    quality: quality.value,
    format: format.value,
  }));
</script>

<template>
  <div class="stack">
    <MediaInput
      :files="files"
      :error="error"
      :busy="busy"
      @select="open"
    />
    <div class="fields">
      <label
        >Widths in pixels<input
          v-model="list"
          :disabled="busy"
        />
      </label>
      <ArchiveFormat
        v-model:format="format"
        v-model:quality="quality"
        :busy="busy"
      />
    </div>
    <p class="note">Smaller originals keep their width. Duplicate sizes are skipped. JPG uses a white background.</p>
    <ArchiveDownload
      filename="responsive.zip"
      title="Responsive HTML"
      :files="files"
      :busy="busy"
      :progress="progress"
      :archive="archive"
      @generate="generate"
    />
  </div>
</template>
