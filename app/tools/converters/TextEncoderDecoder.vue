<script setup lang="ts">
  import { base64 } from "~~/lib/converters";
  import { message } from "~~/lib/shared/files";

  const { id } = useToolPanel();
  const input = useTextInput("");
  const decode = ref(false);
  const error = ref("");
  const output = ref("");

  watch(
    [input, decode],
    () => {
      output.value = "";
      error.value = "";

      try {
        if (!input.value) return;
        if (id === "base64") output.value = base64(input.value, decode.value);
        if (id === "url")
          output.value = decode.value ? decodeURIComponent(input.value) : encodeURIComponent(input.value);
      } catch (e) {
        error.value = message(e);
      }
    },
    { immediate: true },
  );
</script>

<template>
  <div
    class="stack"
    :class="{ 'short-entry': id === 'url' }"
  >
    <label
      >Action<select v-model="decode">
        <option :value="false">Encode</option>
        <option :value="true">Decode</option>
      </select>
    </label>

    <div class="twin">
      <EditorBox v-model="input" />
      <OutputBox
        :text="output"
        file="output.txt"
      />
    </div>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>
