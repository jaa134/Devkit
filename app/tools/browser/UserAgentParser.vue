<script setup lang="ts">
  import { parseAgent } from "~~/lib/browser/agent";

  const input = useTextInput(navigator.userAgent);
  const inspected = computed(() => parseAgent(input.value));
</script>

<template>
  <div class="stack">
    <label
      >User agent<textarea
        v-model="input"
        class="tiny"
      />
    </label>
    <p class="note">User agents may omit or approximate version and device information.</p>
    <BrowserMetrics :values="inspected" />
    <CopyButton :text="JSON.stringify(inspected, null, 2)" />
  </div>
</template>
