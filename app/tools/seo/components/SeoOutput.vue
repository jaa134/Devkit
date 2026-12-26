<script setup lang="ts">
  import { message } from "~~/lib/shared/files";

  const { render, title, file } = defineProps<{ render: () => string; title: string; file: string }>();

  const output = computed(() => {
    try {
      return { text: render() };
    } catch (e) {
      return { error: message(e) };
    }
  });
</script>

<template>
  <p
    v-if="output.error"
    class="error"
  >
    {{ output.error }}
  </p>
  <OutputBox
    v-else
    :title="title"
    :text="output.text || ''"
    :file="file"
    small
  />
</template>
