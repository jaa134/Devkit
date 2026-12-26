<script setup lang="ts">
  import { readableSize } from "~~/lib/shared/files";

  const {
    files,
    multiple = false,
    comparing = false,
    busy = false,
    hint = undefined,
  } = defineProps<{
    files: File[];
    error: string;
    multiple?: boolean;
    comparing?: boolean;
    busy?: boolean;
    hint?: string;
  }>();

  const emit = defineEmits<{ select: [files: File[]] }>();

  function open(items: File[]) {
    if (comparing && files.length === 1 && items.length === 1) emit("select", [files[0]!, items[0]!]);
    else emit("select", items);
  }
</script>

<template>
  <FileDrop
    v-if="!busy"
    :multiple="multiple"
    :compact="!!files.length"
    accept="image/*"
    :title="
      files.length
        ? comparing && files.length === 1
          ? 'Choose second image'
          : 'Replace selection'
        : comparing
          ? 'Choose two images'
          : multiple
            ? 'Select or drop multiple images'
            : 'Choose or drop an image'
    "
    :hint="!files.length ? hint : undefined"
    @files="open"
    @file="open([$event])"
  />
  <p
    v-if="files.length"
    class="note"
  >
    {{ files.length > 1 ? files.length + " files" : files[0]?.name }} ·
    {{ readableSize(files.reduce((sum, file) => sum + file.size, 0)) }}
  </p>
  <p
    v-if="error"
    class="error"
    role="alert"
  >
    {{ error }}
  </p>
</template>
