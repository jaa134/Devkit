<script setup lang="ts">
  import { download, readableSize } from "~~/lib/shared/files";
  import type { bundle } from "~~/lib/images/media";

  defineProps<{
    files: File[];
    archive: Awaited<ReturnType<typeof bundle>> | undefined;
    busy: boolean;
    progress: number;
    title: string;
    filename: string;
  }>();

  const emit = defineEmits<{ generate: [] }>();
</script>

<template>
  <div class="row">
    <button
      class="btn primary"
      :disabled="!files.length || busy"
      @click="emit('generate')"
    >
      {{ busy ? "Processing " + progress + " / " + files.length : "Generate ZIP" }}
    </button>
    <button
      v-if="archive"
      class="btn"
      @click="download(archive.zip, filename)"
    >
      Download ZIP · {{ readableSize(archive.zip.size) }}
    </button>
  </div>
  <details v-if="files.length">
    <summary>Files · {{ files.length }}</summary>
    <div
      tabindex="0"
      class="scroll"
    >
      <p
        v-for="(file, i) in files"
        :key="i"
        class="note"
      >
        {{ file.name }} · {{ readableSize(file.size) }}
      </p>
    </div>
  </details>
  <OutputBox
    v-if="archive"
    :text="archive.markup || archive.files.join('\n')"
    :title="title"
    small
  />
</template>
