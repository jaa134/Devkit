<script setup lang="ts">
  import { samples } from "~~/lib/code/pretty";

  const input = ref(samples.JSON);
  const error = ref("");
  const revision = ref(0);

  useIncoming(async ([file]) => {
    if (file) {
      input.value = await file.text();
      revision.value++;
    }
  });
</script>

<template>
  <div class="twin">
    <div class="stack">
      <EditorBox
        v-model="input"
        json
        :problem="error"
        accept=".js,.jsx,.ts,.html,.xml,.css,.json,.gql,.graphql,.yaml,.yml,.sql,.txt"
        @opened="revision++"
      />
    </div>
    <JsonTreePanel
      :key="revision"
      v-model:error="error"
      :input="input"
    />
  </div>
</template>
