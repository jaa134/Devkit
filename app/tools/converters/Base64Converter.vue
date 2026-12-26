<script setup lang="ts">
  import { base64 } from "~~/lib/converters";
  import { useEncoding } from "./useEncoding";

  const { input, decode, result } = useEncoding(base64);
</script>

<template>
  <div class="stack">
    <label
      >Action<select v-model="decode">
        <option :value="false">Encode</option>
        <option :value="true">Decode</option>
      </select>
    </label>

    <div class="twin">
      <EditorBox v-model="input" />
      <OutputBox
        :text="result.text"
        file="output.txt"
      />
    </div>
    <p
      v-if="result.error"
      class="error"
      role="alert"
    >
      {{ result.error }}
    </p>
  </div>
</template>
