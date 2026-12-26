<script setup lang="ts">
  import { Download } from "@lucide/vue";
  import { download } from "~~/lib/browser";

  const { saveAs } = useWorkspace();
  defineProps<{ text: string; title?: string; file?: string }>();
</script>

<template>
  <div class="row">
    <button
      v-if="text"
      class="btn"
      title="Save snippet"
      aria-label="Save snippet"
      @click="saveAs(file || title || 'Snippet', text)"
    >
      Keep</button
    ><CopyButton :text="text" /><button
      v-if="file"
      class="btn"
      :disabled="!text"
      @click="download(text, file)"
    >
      <Download :size="15" />Save
    </button>
  </div>
</template>
