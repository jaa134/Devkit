<script setup lang="ts">
  import { useJsonWorker } from "./useJsonWorker";
  import { useJsonInput, sampleProject } from "./useJsonInput";

  const { input, left } = useJsonInput(sampleProject);

  const expression = ref("$.tools[*].name"),
    showPaths = ref(false);

  const { result, status, error } = useJsonWorker(() => {
    if (left.value.problem) return;
    return { id: "jsonpath", value: left.value.value, expression: expression.value, showPaths: showPaths.value };
  });
</script>

<template>
  <div class="stack">
    <div class="row">
      <label class="grow"
        >JSONPath expression<input
          v-model="expression"
          spellcheck="false"
        />
      </label>
      <label
        >Return<select v-model="showPaths">
          <option :value="false">Values</option>
          <option :value="true">Paths</option>
        </select>
      </label>
    </div>
    <div class="row">
      <button
        v-for="p in ['$..name', '$.tools[?@.active == true]', '$.tools[0:2]', '$']"
        :key="p"
        class="btn"
        @click="expression = p"
      >
        {{ p }}
      </button>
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
        :title="status || 'Query results'"
        :text="result"
        file="matches.json"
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

<style scoped>
  .grow {
    flex: 1 1 200px;
  }
</style>
