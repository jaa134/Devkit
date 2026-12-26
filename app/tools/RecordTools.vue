<script setup lang="ts">
  import { ArrowLeftRight } from "@lucide/vue";
  import { fromJsonLines, jsonPatch, markdownTable, toJsonLines } from "~~/lib/records";
  import { message } from "~~/lib/browser";

  const { id } = defineProps<{ id: string }>();
  const patch = id === "patch";
  const table = id === "tablemd";

  const input = ref(
    patch
      ? '{"theme":"dark","sizes":[12,16]}'
      : table
        ? "Component,Status,Uses\nButton,Ready,42\nDialog,Review,13"
        : '{"id":1,"name":"Button"}\n{"id":2,"name":"Dialog"}',
  );

  const other = ref('{"theme":"dark","sizes":[12,18],"compact":true}');
  const arrays = ref(false);
  const delimiter = ref("");
  const align = ref<"left" | "center" | "right">("left");
  const direction = ref("array");

  function parse(text: string, side: string) {
    try {
      return JSON.parse(text, (_key, value: unknown) => {
        if (
          typeof value === "number" &&
          (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))
        )
          throw RangeError();
        return value;
      });
    } catch (err) {
      throw Error(
        side +
          (err instanceof RangeError
            ? " contains a number outside the safe range. Use a string for large IDs."
            : " needs valid JSON."),
        { cause: err },
      );
    }
  }

  const result = computed(() => {
    try {
      if (!input.value.trim() || (patch && !other.value.trim())) return { text: "" };

      if (patch) {
        const ops = jsonPatch(parse(input.value, "Original"), parse(other.value, "Modified"), arrays.value);
        return { text: JSON.stringify(ops, null, 2), count: ops.length };
      }

      if (table) return { text: markdownTable(input.value, delimiter.value, align.value) };
      return { text: direction.value === "array" ? fromJsonLines(input.value) : toJsonLines(input.value) };
    } catch (error) {
      return { text: "", error: message(error) };
    }
  });

  const file = computed(() =>
    patch ? "changes.json" : table ? "table.md" : direction.value === "array" ? "records.json" : "records.jsonl",
  );

  function reverse() {
    if (patch) [input.value, other.value] = [other.value, input.value];
    else {
      input.value = result.value.text;
      direction.value = direction.value === "array" ? "lines" : "array";
    }
  }

  function detect(file: File) {
    if (table) delimiter.value = /\.tsv$/i.test(file.name) ? "\t" : "";
    else if (!patch)
      direction.value = /\.(ndjson|jsonl)$/i.test(file.name)
        ? "array"
        : input.value.trimStart().startsWith("[")
          ? "lines"
          : "array";
  }

  useIncoming(async ([first, second]) => {
    input.value = await first!.text();
    detect(first!);
    if (patch && second) other.value = await second.text();
  });
</script>

<template>
  <div class="stack">
    <div
      v-if="table"
      class="fields"
    >
      <label
        >Delimiter<select v-model="delimiter">
          <option value="">Auto-detect</option>
          <option value=",">Comma</option>
          <option :value="'\t'">Tab</option>
          <option value=";">Semicolon</option>
        </select></label
      >
      <label
        >Column alignment<select v-model="align">
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select></label
      >
    </div>
    <div
      v-else
      class="row apart"
    >
      <label
        v-if="patch"
        class="inline"
        ><input
          v-model="arrays"
          type="checkbox"
        />Replace entire arrays</label
      >
      <label
        v-else
        class="inline"
        >Convert<select v-model="direction">
          <option value="array">JSON Lines → JSON array</option>
          <option value="lines">JSON array → JSON Lines</option>
        </select></label
      >
      <button
        class="btn"
        :disabled="!patch && !result.text"
        @click="reverse"
      >
        <ArrowLeftRight :size="14" />{{ patch ? "Swap" : "Convert back" }}
      </button>
    </div>
    <div
      class="twin"
      :class="{ 'pair-inputs': patch }"
    >
      <EditorBox
        v-model="input"
        :title="patch ? 'Original' : table ? 'Delimited text' : 'Input'"
        :accept="patch ? '.json' : table ? '.csv,.tsv,.txt' : '.jsonl,.ndjson,.json,.txt'"
        @opened="detect"
      />
      <EditorBox
        v-if="patch"
        v-model="other"
        title="Modified"
        accept=".json"
      />
      <OutputBox
        v-else
        :text="result.text"
        :title="table ? 'Markdown' : direction === 'array' ? 'JSON array' : 'JSON Lines'"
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
    <OutputBox
      v-if="patch"
      :text="result.text"
      :title="'JSON Patch' + (result.count === undefined ? '' : ' · ' + result.count + ' operations')"
      small
      :file="file"
    />
  </div>
</template>
