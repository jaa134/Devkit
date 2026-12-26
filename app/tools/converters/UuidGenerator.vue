<script setup lang="ts">
  import { RefreshCw } from "@lucide/vue";
  import { message } from "~~/lib/shared/files";

  const error = ref("");
  const output = ref("");
  const amount = ref(5);

  function generate() {
    output.value = "";
    error.value = "";

    try {
      output.value = Array.from({ length: amount.value }, () => crypto.randomUUID()).join("\n");
    } catch (e) {
      error.value = message(e);
    }
  }

  watch(amount, generate, { immediate: true });
</script>

<template>
  <div class="stack">
    <label
      >UUIDs · {{ amount
      }}<input
        v-model.number="amount"
        type="range"
        min="1"
        max="100"
      />
    </label>
    <button
      class="btn primary"
      @click="generate"
    >
      <RefreshCw :size="16" />Generate new UUIDs
    </button>
    <OutputBox
      :text="output"
      file="uuids.txt"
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
