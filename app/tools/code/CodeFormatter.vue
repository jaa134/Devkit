<script setup lang="ts">
  import { formatCode } from "~~/lib/code/format";
  import { usePreview } from "./usePreview";

  const input = useTextInput('const colors=["violet","teal"];function pick(i){return colors[i]}');
  const parser = ref("babel");
  const { indent } = useWorkspace().editors;
  const indentation = ref(indent.value);
  watch(indent, (n) => (indentation.value = n));

  const extension = computed(
    () => (({ babel: "js", typescript: "ts" }) as Record<string, string>)[parser.value] || parser.value,
  );

  const { error, result, busy } = usePreview(input, () => formatCode(input.value, parser.value, indentation.value), {
    dependencies: [parser, indentation],
    delay: 220,
  });
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Language<select v-model="parser">
          <option value="babel">JavaScript / JSX</option>
          <option value="typescript">TypeScript / TSX</option>
          <option value="css">CSS</option>
          <option value="html">HTML</option>
        </select>
      </label>
      <label
        >Formatting<select v-model="indentation">
          <option :value="2">2 spaces</option>
          <option :value="4">4 spaces</option>
        </select>
      </label>
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        title="Input"
        accept=".txt,.json,.html,.js,.ts,.css,.jsx,.tsx,.md"
      />
      <OutputBox
        :text="result"
        title="Output"
        :file="'formatted.' + extension"
      />
    </div>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <p
      v-else-if="busy"
      class="note"
    >
      Working…
    </p>
  </div>
</template>

<style scoped>
  .error {
    white-space: pre-wrap;
  }
</style>
