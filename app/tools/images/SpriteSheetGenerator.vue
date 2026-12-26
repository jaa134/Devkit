<script setup lang="ts">
  import { useImageArchive } from "./useImageArchive";

  const size = ref(64);
  const columns = ref(4);

  const { files, archive, busy, progress, error, open, generate } = useImageArchive(() => ({
    mode: "sprite",
    size: size.value,
    columns: columns.value,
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
    <div class="fields">
      <label
        >Tile size (px)<input
          v-model.number="size"
          type="number"
          min="1"
          max="16384"
          :disabled="busy"
        />
      </label>
      <label
        >Columns<input
          v-model.number="columns"
          :disabled="busy"
          type="number"
          min="1"
          max="100"
        />
      </label>
    </div>
    <p class="note">Each image is fit into a transparent square tile.</p>
    <ArchiveDownload
      filename="sprite.zip"
      title="Sprite CSS"
      :files="files"
      :busy="busy"
      :progress="progress"
      :archive="archive"
      @generate="generate"
    />
  </div>
</template>
