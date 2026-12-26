<script setup lang="ts">
  import { Download } from "@lucide/vue";
  import { download } from "~~/lib/shared/files";

  defineProps<{ input: string; extension: string }>();
</script>

<template>
  <div class="row apart">
    <strong>Preview</strong>
    <div class="row">
      <slot />
      <button
        class="btn"
        :disabled="!input"
        @click="download(input, 'devkit.' + extension)"
      >
        <Download :size="15" />Save {{ extension.toUpperCase() }}
      </button>
    </div>
  </div>
</template>
