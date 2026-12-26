<script setup lang="ts">
  import { toZod } from "~~/lib/code/data";
  import { useJsonInput, sampleProject } from "./useJsonInput";

  const { input, left } = useJsonInput(sampleProject);
  const name = ref("Project");

  const { result, error } = usePreview(input, () => (left.value.problem ? "" : toZod(left.value.value, name.value)), {
    dependencies: [name],
    delay: 130,
  });
</script>

<template>
  <div class="stack">
    <div class="row">
      <label class="inline">Type name<input v-model.trim="name" /> </label>
      <span class="note">Fields missing from some array entries become optional.</span>
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        title="JSON input"
        accept=".json,.txt"
        json
        :problem="left.problem"
      />
      <OutputBox
        title="Zod schema"
        :text="result"
        :file="name + '.ts'"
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
