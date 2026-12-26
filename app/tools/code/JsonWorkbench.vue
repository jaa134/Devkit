<script setup lang="ts">
  import { compareLocales, toZod } from "~~/lib/code/data";
  import { message } from "~~/lib/shared/files";
  import type { SchemaDraft } from "@cfworker/json-schema";

  const { id } = useToolPanel();
  const pair = id === "schema" || id === "i18n";

  const input = ref(
    id === "i18n"
      ? '{\n  "nav": { "back": "Back", "save": "Save" },\n  "welcome": "Hello, {name}"\n}'
      : '{\n  "project": "Devkit",\n  "tools": [\n    { "name": "Resize", "active": true },\n    { "name": "Crop", "active": false }\n  ]\n}',
  );

  const other = ref(
    id === "i18n"
      ? '{\n  "nav": { "back": "Retour" },\n  "welcome": "Bonjour, {user}"\n}'
      : '{\n  "type": "object",\n  "required": ["project", "tools"],\n  "properties": {\n    "project": { "type": "string" },\n    "tools": { "type": "array", "minItems": 1 }\n  }\n}',
  );

  const draft = ref<SchemaDraft>("2020-12");

  const expression = ref("$.tools[*].name"),
    showPaths = ref(false),
    name = ref("Project");

  const result = ref(""),
    status = ref(""),
    error = ref(""),
    invalid = ref(false);

  function parse(source: string) {
    try {
      return { value: JSON.parse(source) };
    } catch (e) {
      return { problem: source.trim() ? message(e) : "Enter JSON." };
    }
  }

  const left = computed(() => parse(input.value)),
    right = computed(() => parse(other.value));

  watch(
    [left, right, expression, showPaths, name, draft],
    (_, __, cleanup) => {
      status.value = result.value = error.value = "";
      invalid.value = false;
      if (left.value.problem || (pair && right.value.problem)) return;
      let job: Worker | undefined;
      let timeout: ReturnType<typeof setTimeout>;

      const start = setTimeout(() => {
        try {
          const value = left.value.value;

          if (id === "i18n") {
            const { count, issues } = compareLocales(value, right.value.value);
            result.value = issues.join("\n") || "Keys and placeholders match.";
            status.value = count + " source entries · " + issues.length + " issues";
            invalid.value = !!issues.length;
          } else if (id === "zod") {
            result.value = toZod(value, name.value);
          } else {
            job = new Worker(new URL("../../../lib/code/query.worker.ts", import.meta.url), { type: "module" });

            timeout = setTimeout(() => {
              job?.terminate();
              error.value = "Processing timed out. Simplify the expression or input.";
            }, 4000);

            job.onmessage = ({ data }) => {
              clearTimeout(timeout);
              job?.terminate();
              result.value = data.text || "";
              error.value = data.error || "";
              status.value = data.status || "";
              invalid.value = !!data.invalid;
            };

            job.postMessage({
              id,
              value,
              schema: right.value.value,
              draft: draft.value,
              expression: expression.value,
              showPaths: showPaths.value,
            });
          }
        } catch (e) {
          error.value = message(e);
        }
      }, 130);

      cleanup(() => {
        clearTimeout(start);
        clearTimeout(timeout);
        job?.terminate();
      });
    },
    { immediate: true },
  );

  useIncoming(async (files) => {
    input.value = await files[0]!.text();
    if (pair && files[1]) other.value = await files[1].text();
  });
</script>

<template>
  <div class="stack">
    <div
      v-if="id === 'jsonpath'"
      class="row"
    >
      <label class="grow"
        >JSONPath expression<input
          v-model="expression"
          spellcheck="false"
      /></label>
      <label
        >Return<select v-model="showPaths">
          <option :value="false">Values</option>
          <option :value="true">Paths</option>
        </select></label
      >
    </div>
    <div
      v-if="id === 'jsonpath'"
      class="row"
    >
      <button
        v-for="p in ['$..name', '$.tools[?@.active == true]', '$.tools[0:2]', '$']"
        :key="p"
        class="btn"
        @click="expression = p"
      >
        {{ p }}
      </button>
    </div>
    <div
      v-if="id === 'schema'"
      class="row"
    >
      <label class="inline"
        >Schema draft<select v-model="draft">
          <option
            v-for="d in ['2020-12', '2019-09', '7', '4']"
            :key="d"
          >
            {{ d }}
          </option>
        </select></label
      ><span class="note">Choose the draft used by your schema. External references are not fetched.</span>
    </div>
    <div
      v-if="id === 'zod'"
      class="row"
    >
      <label class="inline">Type name<input v-model.trim="name" /></label
      ><span class="note">Fields missing from some array entries become optional.</span>
    </div>
    <div
      class="twin"
      :class="{ 'pair-inputs': pair }"
    >
      <EditorBox
        v-model="input"
        :title="id === 'i18n' ? 'Source locale' : 'JSON input'"
        accept=".json,.txt"
        json
        :problem="left.problem"
      />
      <EditorBox
        v-if="pair"
        v-model="other"
        :title="id === 'schema' ? 'JSON Schema' : 'Target locale'"
        json
        accept=".json,.txt"
        :problem="right.problem"
      />
      <OutputBox
        v-else
        :title="id === 'zod' ? 'Zod schema' : status || 'Query results'"
        :text="result"
        :file="id === 'zod' ? name + '.ts' : 'matches.json'"
      />
    </div>
    <OutputBox
      v-if="pair && result"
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
  .grow {
    flex: 1 1 200px;
  }
  .issue :deep(strong) {
    color: var(--amber, #ffd08f);
  }
</style>
