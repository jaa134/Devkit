<script setup lang="ts">
  import { ArrowLeftRight } from "@lucide/vue";
  import { jsonPatch } from "~~/lib/code/records";
  import { message } from "~~/lib/shared/files";

  const input = ref('{"theme":"dark","sizes":[12,16]}');
  const other = ref('{"theme":"dark","sizes":[12,18],"compact":true}');
  const arrays = ref(false);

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
      if (!input.value.trim() || !other.value.trim()) return { text: "" };
      const ops = jsonPatch(parse(input.value, "Original"), parse(other.value, "Modified"), arrays.value);
      return { text: JSON.stringify(ops, null, 2), count: ops.length };
    } catch (error) {
      return { text: "", error: message(error) };
    }
  });

  function reverse() {
    [input.value, other.value] = [other.value, input.value];
  }

  useIncoming(async ([first, second]) => {
    input.value = await first!.text();
    if (second) other.value = await second.text();
  });
</script>

<template>
  <div class="stack">
    <div class="row apart">
      <label class="inline">
        <input
          v-model="arrays"
          type="checkbox"
        />Replace entire arrays</label
      >
      <button
        class="btn"
        @click="reverse"
      >
        <ArrowLeftRight :size="14" />Swap
      </button>
    </div>
    <div class="twin pair-inputs">
      <EditorBox
        v-model="input"
        title="Original"
        accept=".json"
      />
      <EditorBox
        v-model="other"
        title="Modified"
        accept=".json"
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
      :text="result.text"
      :title="'JSON Patch' + (result.count === undefined ? '' : ' · ' + result.count + ' operations')"
      small
      file="changes.json"
    />
  </div>
</template>
