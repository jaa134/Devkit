<script setup lang="ts">
  import { marked } from "marked";
  import { usePreview } from "./usePreview";

  const input = useTextInput(
    "# Frontend notes\n\nWrite **Markdown** here.\n\n- Design the layout\n- Check contrast\n- Test on mobile",
  );

  const { error, result } = usePreview(input, () => marked.parse(input.value, { async: false }));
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
          extension="md"
        >
          <CopyButton
            label="Copy HTML"
            :text="result"
          />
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
