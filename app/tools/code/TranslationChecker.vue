<script setup lang="ts">
  import { compareLocales } from "~~/lib/code/data";
  import { useJsonPair } from "./useJsonInput";
  import { message } from "~~/lib/shared/files";

  const { input, other, left, right } = useJsonPair(
    '{\n  "nav": { "back": "Back", "save": "Save" },\n  "welcome": "Hello, {name}"\n}',
    '{\n  "nav": { "back": "Retour" },\n  "welcome": "Bonjour, {user}"\n}',
  );

  const result = ref(""),
    status = ref(""),
    error = ref(""),
    invalid = ref(false);

  watch(
    [left, right],
    (_, __, cleanup) => {
      status.value = result.value = error.value = "";
      invalid.value = false;
      if (left.value.problem || right.value.problem) return;

      const start = setTimeout(() => {
        try {
          const value = left.value.value;
          const { count, issues } = compareLocales(value, right.value.value);
          result.value = issues.join("\n") || "Keys and placeholders match.";
          status.value = count + " source entries · " + issues.length + " issues";
          invalid.value = !!issues.length;
        } catch (e) {
          error.value = message(e);
        }
      }, 130);

      cleanup(() => clearTimeout(start));
    },
    { immediate: true },
  );
</script>

<template>
  <div class="stack">
    <div class="twin pair-inputs">
      <EditorBox
        v-model="input"
        title="Source locale"
        accept=".json,.txt"
        json
        :problem="left.problem"
      />
      <EditorBox
        v-model="other"
        title="Target locale"
        json
        accept=".json,.txt"
        :problem="right.problem"
      />
    </div>
    <OutputBox
      v-if="result"
      :title="status"
      :class="{ issue: invalid }"
      :text="result"
      small
      file="report.txt"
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

<style scoped>
  .issue :deep(strong) {
    color: var(--amber, #ffd08f);
  }
</style>
