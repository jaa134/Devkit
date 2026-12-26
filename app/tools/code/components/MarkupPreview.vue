<script setup lang="ts">
  import { safePreview } from "~~/lib/code/format";

  const { html } = defineProps<{ html: string }>();
  const preview = computed(() => safePreview(html));
  usePublishedOutput(() => ({ text: html, file: "preview.html" }));
</script>

<template>
  <iframe
    title="Static preview"
    sandbox=""
    :srcdoc="preview"
  />
  <p class="note">Preview only. Scripts and remote assets are disabled.</p>
</template>

<style scoped>
  iframe {
    width: 100%;
    height: 340px;
    border: 1px solid var(--line);
    border-radius: 10px;
  }
  @container bench (max-width:680px) {
    iframe {
      height: clamp(190px, 32vh, 290px);
    }
  }
</style>
