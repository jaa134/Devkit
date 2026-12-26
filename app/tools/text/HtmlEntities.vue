<script setup lang="ts">
  import { entities } from "~~/lib/text";

  const decode = ref(false);

  const input = useTextInput("");
  const output = computed(() => entities(input.value, decode.value));
</script>

<template>
  <div class="stack">
    <label
      >Action<select v-model="decode">
        <option :value="false">Escape HTML</option>
        <option :value="true">Decode entities</option>
      </select>
    </label>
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
