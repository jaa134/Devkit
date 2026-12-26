<script setup lang="ts">
  import { mockRows } from "~~/lib/code/markup";
  import { usePreview } from "./usePreview";

  const input = useTextInput('{"id":"id","name":"name","email":"email","active":"boolean","role":["editor","reader"]}');
  const count = ref(10);
  const regen = ref(0);

  const { error, result, busy } = usePreview(input, () => JSON.stringify(mockRows(input.value, count.value), null, 2), {
    dependencies: [count, regen],
    delay: 140,
  });
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Records · {{ count
        }}<input
          v-model.number="count"
          type="range"
          min="1"
          max="500"
        />
      </label>
      <button
        class="btn"
        @click="regen++"
      >
        Regenerate
      </button>
    </div>
    <p class="note">
      Use id, uuid, name, email, boolean, number, date, or an array of choices. Other values are copied literally.
    </p>
    <div class="twin">
      <EditorBox
        v-model="input"
        accept=".json"
      />
      <OutputBox
        :text="result"
        file="records.json"
        :title="busy ? 'Processing…' : 'Output'"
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
