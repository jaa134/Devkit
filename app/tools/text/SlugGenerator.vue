<script setup lang="ts">
  import { slug } from "~~/lib/text";

  const input = useTextInput("");
  const output = computed(() => slug(input.value));
</script>

<template>
  <div class="stack short-entry">
    <div class="twin">
      <EditorBox
        v-model="input"
        accept="text/*,.md"
      />
      <OutputBox
        :text="output"
        file="output.txt"
      />
    </div>
  </div>
</template>
