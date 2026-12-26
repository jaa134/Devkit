<script setup lang="ts">
  import { Download, Send, Bookmark } from "@lucide/vue";
  import { download } from "~~/lib/shared/files";

  const {
    snippets: { saveAs },
    transfers: { routeText },
  } = useWorkspace();

  const { id } = useToolPanel();
  const props = defineProps<{ text: string; title?: string; file?: string }>();
  usePublishedOutput(() => ({ text: props.text, file: props.file || "result.txt" }));
</script>

<template>
  <div class="row output-actions">
    <button
      v-if="file"
      class="btn"
      :disabled="!text"
      title="Send to another tool"
      aria-label="Send to another tool"
      @click="routeText(text, file, id)"
    >
      <Send :size="15" />
    </button>
    <button
      v-if="text"
      class="btn"
      title="Save snippet"
      aria-label="Keep · Save snippet"
      @click="saveAs(file || title || 'Snippet', text, file)"
    >
      <Bookmark :size="15" /><span>Keep</span></button
    ><CopyButton :text="text" /><button
      v-if="file"
      class="btn"
      :disabled="!text"
      aria-label="Save"
      :title="'Download ' + file"
      @click="download(text, file)"
    >
      <Download :size="15" /><span>Save</span>
    </button>
  </div>
</template>
