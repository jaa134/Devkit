<script setup lang="ts">
  import { generateTypes, samples } from "~~/lib/code/pretty";

  const input = useTextInput(samples.JSON);
  const root = ref("Root");

  const { busy, result, error } = usePreview(
    input,
    () => (input.value.trim() ? generateTypes(JSON.parse(input.value), root.value) : ""),
    { dependencies: [root], delay: 140 },
  );
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label>Root name<input v-model.trim="root" /> </label>
    </div>
    <div class="twin">
      <div class="stack">
        <EditorBox
          v-model="input"
          json
          :problem="error"
          accept=".js,.jsx,.ts,.html,.xml,.css,.json,.gql,.graphql,.yaml,.yml,.sql,.txt"
        />
      </div>
      <FormattedCode
        :result="result"
        :busy="busy"
        output-lang="TypeScript"
        label="Generated types"
      />
    </div>
  </div>
</template>
