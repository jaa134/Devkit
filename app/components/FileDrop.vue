<script setup lang="ts">
  import { UploadCloud } from "@lucide/vue";

  const props = defineProps<{
    multiple?: boolean;
    accept?: string;
    title?: string;
    hint?: string;
    compact?: boolean;
  }>();

  const emit = defineEmits<{ file: [value: File]; files: [value: File[]] }>();
  const input = ref<HTMLInputElement>();
  const drag = ref(false);

  function choose(files?: FileList | null) {
    drag.value = false;

    if (files?.[0]) {
      if (props.multiple) emit("files", [...files]);
      else emit("file", files[0]);
    }

    if (input.value) input.value.value = "";
  }
</script>

<template>
  <div class="file-area">
    <input
      ref="input"
      hidden
      type="file"
      :multiple="multiple"
      :accept="accept"
      :aria-label="title || 'Choose file'"
      @change="choose(input?.files)"
    />
    <button
      class="drop"
      :class="{ drag, compact }"
      @click="input?.click()"
      @dragover.prevent="drag = true"
      @dragleave="drag = false"
      @drop.prevent="choose($event.dataTransfer?.files)"
    >
      <UploadCloud :size="compact ? 17 : 38" />
      <strong>{{ title || "Drop a file here or click to browse" }}</strong>
      <span v-if="hint">{{ hint }}</span>
    </button>
  </div>
</template>
