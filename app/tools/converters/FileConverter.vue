<script setup lang="ts">
  import { convertData, formats, type DataFormat } from "~~/lib/converters";
  import { message } from "~~/lib/shared/files";

  const input = ref('[\n  {"name": "Violet", "hex": "#7654F5"},\n  {"name": "Teal", "hex": "#22CCBB"}\n]');
  const from = ref<DataFormat>("JSON");
  const to = ref<DataFormat>("CSV");
  const error = ref("");
  const output = ref("");

  async function open(file: File) {
    error.value = "";

    try {
      const extension = file.name.split(".").at(-1)?.toUpperCase();
      const format = formats.find((name) => name === extension) || (extension === "YML" ? "YAML" : undefined);
      if (format) from.value = format;
      if (to.value === from.value) to.value = from.value === "JSON" ? "CSV" : "JSON";
      input.value = await file.text();
    } catch (e) {
      error.value = message(e);
    }
  }

  watch(
    [input, from, to],
    () => {
      output.value = "";
      error.value = "";

      try {
        if (!input.value) return;
        output.value = convertData(input.value, from.value, to.value);
      } catch (e) {
        error.value = message(e);
      }
    },
    { immediate: true },
  );

  useIncoming((files) => open(files[0]!));
</script>

<template>
  <div class="stack">
    <FileDrop
      title="Open JSON, CSV, TSV, or YAML"
      accept=".json,.csv,.tsv,.yml,.yaml"
      compact
      @file="open"
    />
    <div class="fields">
      <label
        >From<select v-model="from">
          <option
            v-for="name in formats"
            :key="name"
          >
            {{ name }}
          </option>
        </select>
      </label>
      <label
        >To<select v-model="to">
          <option
            v-for="name in formats"
            :key="name"
          >
            {{ name }}
          </option>
        </select>
      </label>
    </div>
    <p class="note">
      CSV and TSV use the first row as headers and read values as text. Spreadsheet formulas are escaped on export.
    </p>
    <div class="twin">
      <EditorBox v-model="input" />
      <OutputBox
        :text="output"
        :file="'converted.' + to.toLowerCase()"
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
