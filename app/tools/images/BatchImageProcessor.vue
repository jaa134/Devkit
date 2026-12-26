<script setup lang="ts">
  import { useImageArchive } from "./useImageArchive";
  import { batchName, type ExportFormat } from "~~/lib/images/media";

  const pattern = ref("{name}-{n}"),
    renameOnly = ref(false);

  const format = ref<ExportFormat>("jpeg");
  const quality = ref(82);
  const size = ref(1600);

  const { files, archive, busy, progress, error, open, generate } = useImageArchive(() => ({
    mode: "batch",
    pattern: pattern.value,
    renameOnly: renameOnly.value,
    size: size.value,
    quality: quality.value,
    format: format.value,
  }));
</script>

<template>
  <div class="stack">
    <MediaInput
      :files="files"
      :error="error"
      multiple
      :busy="busy"
      @select="open"
    />
    <div class="stack">
      <div class="fields">
        <label
          >Filename pattern<input
            v-model="pattern"
            :disabled="busy"
          />
        </label>
        <label class="inline">
          <input
            v-model="renameOnly"
            type="checkbox"
            :disabled="busy"
          />Rename only · preserve original files</label
        >
      </div>
      <p class="note">
        Use {name} for the original stem, {n} for the index, or {nnn} for a padded number.
        <template v-if="files[0]">First name · {{ batchName(pattern, files[0], 0) }}</template>
      </p>
    </div>
    <template v-if="!renameOnly">
      <div class="fields">
        <label
          >Maximum width (px)<input
            v-model.number="size"
            type="number"
            min="1"
            max="16384"
            :disabled="busy"
          />
        </label>
        <ArchiveFormat
          v-model:format="format"
          v-model:quality="quality"
          :busy="busy"
          auto
        />
      </div>
      <p class="note">Smaller originals keep their width. Duplicate sizes are skipped. JPG uses a white background.</p>
    </template>
    <ArchiveDownload
      filename="batch.zip"
      title="Archive contents"
      :files="files"
      :busy="busy"
      :progress="progress"
      :archive="archive"
      @generate="generate"
    />
  </div>
</template>
