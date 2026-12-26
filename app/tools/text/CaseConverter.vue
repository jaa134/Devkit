<script setup lang="ts">
  import { convertCase, cases } from "~~/lib/text";

  const mode = ref("camelCase");

  const input = useTextInput("");
  const output = computed(() => convertCase(input.value, mode.value));
</script>

<template>
  <div class="stack short-entry">
    <label
      >Output case<select v-model="mode">
        <option
          v-for="name in cases"
          :key="name"
        >
          {{ name }}
        </option>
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
