<script setup lang="ts">
  import { Download } from "@lucide/vue";
  import { download } from "~~/lib/browser";

  defineProps<{ text: string; title?: string; file?: string; small?: boolean }>();
</script>

<template>
  <div class="stack output">
    <div class="row apart">
      <strong>{{ title || "Output" }}</strong>
      <div class="row">
        <CopyButton :text="text" /><button
          v-if="file"
          class="btn"
          :disabled="!text"
          @click="download(text, file)"
        >
          <Download :size="15" />Save
        </button>
      </div>
    </div>
    <pre
      v-if="small"
      class="code-block"
      >{{ text || "—" }}</pre>
    <textarea
      v-else
      :value="text"
      :aria-label="title || 'Output'"
      readonly
      spellcheck="false"
      placeholder="Results appear here."
    />
  </div>
</template>
