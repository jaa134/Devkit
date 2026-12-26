<script setup lang="ts">
  import { prettyJson } from "~~/lib/code/format";
  import { usePreview } from "./usePreview";

  const input = useTextInput('{"tool":"Devkit","features":["images","colors","code"],"local":true}');
  const { indent } = useWorkspace().editors;
  const indentation = ref(indent.value);
  watch(indent, (n) => (indentation.value = n));

  const { error, result } = usePreview(input, () => prettyJson(input.value, indentation.value), {
    dependencies: [indentation],
  });
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Formatting<select v-model="indentation">
          <option :value="2">2 spaces</option>
          <option :value="4">4 spaces</option>
          <option :value="0">Minify</option>
        </select>
      </label>
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        :problem="error"
        json
        title="Input"
        accept=".txt,.json,.html,.js,.ts,.css,.jsx,.tsx,.md"
      />
      <OutputBox
        :text="result"
        title="Output"
        file="formatted.json"
      />
    </div>
    <p
      v-if="result"
      class="pass"
    >
      Valid JSON
    </p>
  </div>
</template>

<style scoped>
  .pass {
    color: var(--good);
  }
</style>
