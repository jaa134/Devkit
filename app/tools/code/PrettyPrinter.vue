<script setup lang="ts">
  import { languages, samples, languageForFile, detectLanguage, type Language } from "~~/lib/code/pretty";
  import { usePrettyFormat } from "./usePrettyFormat";

  const lang = ref<Language | "Auto">("Auto");
  const input = ref(samples.JSON);
  const effective = computed(() => (lang.value === "Auto" ? detectLanguage(input.value) : lang.value));
  const examples = ref<Language>("JSON");
  const tree = ref(false);
  const treeError = ref("");
  const isTree = computed(() => effective.value === "JSON" && tree.value);
  const code = computed(() => (isTree.value ? "" : input.value));
  const { spaces, compact, dialect, busy, error, result } = usePrettyFormat(code, effective);

  function fileLanguage(file: File) {
    lang.value = languageForFile(file.name);
    tree.value = false;
  }

  useIncoming(async ([file]) => {
    input.value = await file!.text();
    fileLanguage(file!);
  });

  function loadSample() {
    input.value = samples[examples.value];
    lang.value = examples.value;
    tree.value = false;
  }
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Language<select v-model="lang">
          <option value="Auto">Auto · {{ detectLanguage(input) }}</option>
          <option
            v-for="name in languages"
            :key="name"
          >
            {{ name }}
          </option>
        </select>
      </label>
      <SqlDialectSelect
        v-if="effective === 'SQL'"
        v-model="dialect"
      />
      <FormatOptions
        v-if="!isTree"
        v-model:compact="compact"
        v-model:spaces="spaces"
      />
      <label
        v-if="effective === 'JSON'"
        class="inline"
      >
        <input
          v-model="tree"
          type="checkbox"
        />Tree view</label
      >
    </div>
    <div class="twin">
      <div class="stack">
        <EditorBox
          v-model="input"
          :problem="isTree ? treeError : error"
          :json="effective === 'JSON'"
          accept=".js,.jsx,.ts,.html,.xml,.css,.json,.gql,.graphql,.yaml,.yml,.sql,.txt"
          @opened="fileLanguage"
        />
        <div class="row demo">
          <select
            v-model="examples"
            aria-label="Sample language"
          >
            <option
              v-for="item in languages"
              :key="item"
            >
              {{ item }}
            </option>
          </select>
          <button
            class="btn"
            @click="loadSample"
          >
            Load sample
          </button>
        </div>
      </div>
      <JsonTreePanel
        v-if="isTree"
        v-model:error="treeError"
        :input="input"
      />
      <FormattedCode
        v-else
        :result="result"
        :busy="busy"
        :output-lang="effective"
        :label="compact ? 'Minified output' : 'Formatted output'"
      />
    </div>
  </div>
</template>

<style scoped>
  .demo select {
    width: 145px;
  }
</style>
