<script setup lang="ts">
  import type { SchemaDraft } from "@cfworker/json-schema";
  import { useJsonWorker } from "./useJsonWorker";
  import { useJsonPair, sampleProject } from "./useJsonInput";

  const draft = ref<SchemaDraft>("2020-12");

  const { input, other, left, right } = useJsonPair(
    sampleProject,
    '{\n  "type": "object",\n  "required": ["project", "tools"],\n  "properties": {\n    "project": { "type": "string" },\n    "tools": { "type": "array", "minItems": 1 }\n  }\n}',
  );

  const { result, error, status, invalid } = useJsonWorker(() => {
    if (left.value.problem || right.value.problem) return;
    return { id: "schema", value: left.value.value, schema: right.value.value, draft: draft.value };
  });
</script>

<template>
  <div class="stack">
    <div class="row">
      <label class="inline"
        >Schema draft<select v-model="draft">
          <option
            v-for="d in ['2020-12', '2019-09', '7', '4']"
            :key="d"
          >
            {{ d }}
          </option>
        </select>
      </label>
      <span class="note">Choose the draft used by your schema. External references are not fetched.</span>
    </div>
    <div class="twin pair-inputs">
      <EditorBox
        v-model="input"
        title="JSON input"
        accept=".json,.txt"
        json
        :problem="left.problem"
      />
      <EditorBox
        v-model="other"
        title="JSON Schema"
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
