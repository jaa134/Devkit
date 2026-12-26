<script setup lang="ts">
  import { ArrowLeftRight } from "@lucide/vue";
  import { fromJsonLines, toJsonLines } from "~~/lib/code/records";
  import { message } from "~~/lib/shared/files";

  const input = ref('{"id":1,"name":"Button"}\n{"id":2,"name":"Dialog"}');
  const direction = ref("array");

  const result = computed(() => {
    try {
      if (!input.value.trim()) return { text: "" };
      return { text: direction.value === "array" ? fromJsonLines(input.value) : toJsonLines(input.value) };
    } catch (error) {
      return { text: "", error: message(error) };
    }
  });

  function detect(file: File) {
    direction.value = /\.(ndjson|jsonl)$/i.test(file.name)
      ? "array"
      : input.value.trimStart().startsWith("[")
        ? "lines"
        : "array";
  }

  useIncoming(async ([first]) => {
    if (!first) return;
    input.value = await first!.text();
    detect(first);
  });

  const file = computed(() => (direction.value === "array" ? "records.json" : "records.jsonl"));

  function reverse() {
    input.value = result.value.text;
    direction.value = direction.value === "array" ? "lines" : "array";
  }
</script>

<template>
  <div class="stack">
    <div class="row apart">
      <label class="inline"
        >Convert<select v-model="direction">
          <option value="array">JSON Lines → JSON array</option>
          <option value="lines">JSON array → JSON Lines</option>
        </select>
      </label>
      <button
        class="btn"
        :disabled="!result.text"
        @click="reverse"
      >
        <ArrowLeftRight :size="14" />Convert back
      </button>
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        title="Input"
        accept=".jsonl,.ndjson,.json,.txt"
        @opened="detect"
      />
      <OutputBox
        :text="result.text"
        :title="direction === 'array' ? 'JSON array' : 'JSON Lines'"
        :file="file"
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
