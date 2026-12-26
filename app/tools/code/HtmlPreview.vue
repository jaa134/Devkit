<script setup lang="ts">
  import { usePreview } from "./usePreview";

  const input = useTextInput(
    "<style>\n  h1 { color: #bd9fff; }\n</style>\n<h1>Hello, world!</h1>\n<p>Edit the markup to preview it here.</p>",
  );

  const { error, result } = usePreview(input, () => input.value);
</script>

<template>
  <div class="stack">
    <div class="twin">
      <EditorBox
        v-model="input"
        title="Input"
        accept=".txt,.json,.html,.js,.ts,.css,.jsx,.tsx,.md"
      />
      <div class="stack">
        <PreviewActions
          :input="input"
          extension="html"
        >
        </PreviewActions>
        <MarkupPreview :html="result" />
      </div>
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

<style scoped>
  .error {
    white-space: pre-wrap;
  }
</style>
