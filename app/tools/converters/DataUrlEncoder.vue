<script setup lang="ts">
  import { readableSize } from "~~/lib/shared/files";

  const error = ref("");
  const output = ref("");
  const fileName = ref("");

  function open(file: File) {
    error.value = "";
    fileName.value = file.name + " · " + readableSize(file.size);
    const reader = new FileReader();

    reader.onload = () => {
      output.value = String(reader.result);
    };

    reader.onerror = () => {
      error.value = "Could not read the file.";
    };

    reader.readAsDataURL(file);
  }

  useIncoming((files) => open(files[0]!));
</script>

<template>
  <div class="stack">
    <FileDrop
      title="Choose a file"
      :hint="fileName"
      :compact="!!output"
      @file="open"
    />
    <OutputBox
      v-if="output"
      title="Data URL"
      :text="output"
      file="data-url.txt"
    />
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>
