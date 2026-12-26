<script setup lang="ts">
  import { sitemap } from "~~/lib/web";

  const input = useTextInput("https://example.com/\nhttps://example.com/tools");

  function markup() {
    return sitemap(input.value);
  }
</script>

<template>
  <div class="twin">
    <EditorBox
      v-model="input"
      title="One URL per line"
      accept=".txt"
    />
    <div class="stack">
      <SeoOutput
        :render="markup"
        title="sitemap.xml"
        file="sitemap.xml"
      />
    </div>
  </div>
</template>
