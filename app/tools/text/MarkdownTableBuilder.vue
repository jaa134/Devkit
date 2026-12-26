<script setup lang="ts">
  import { markdownTable } from "~~/lib/code/records";
  import { message } from "~~/lib/shared/files";

  const input = ref("Component,Status,Uses\nButton,Ready,42\nDialog,Review,13");
  const delimiter = ref("");
  const align = ref<"left" | "center" | "right">("left");

  const result = computed(() => {
    try {
      if (!input.value.trim()) return { text: "" };
      return { text: markdownTable(input.value, delimiter.value, align.value) };
    } catch (error) {
      return { text: "", error: message(error) };
    }
  });

  function detect(file: File) {
    delimiter.value = /\.tsv$/i.test(file.name) ? "\t" : "";
  }

  useIncoming(async ([first]) => {
    if (!first) return;
    input.value = await first!.text();
    detect(first);
  });
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Delimiter<select v-model="delimiter">
          <option value="">Auto-detect</option>
          <option value=",">Comma</option>
          <option :value="'\t'">Tab</option>
          <option value=";">Semicolon</option>
        </select>
      </label>
      <label
        >Column alignment<select v-model="align">
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </label>
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        title="Delimited text"
        accept=".csv,.tsv,.txt"
        @opened="detect"
      />
      <OutputBox
        :text="result.text"
        title="Markdown"
        file="table.md"
      />
    </div>
    <p
      v-if="result.error"
      role="alert"
      class="error"
    >
      {{ result.error }}
    </p>
  </div>
</template>
