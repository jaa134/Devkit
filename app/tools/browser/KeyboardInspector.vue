<script setup lang="ts">
  const inspected = ref<Record<string, string>>({});
  const events = ref<string[]>([]);

  function inspect(e: KeyboardEvent) {
    if (e.key !== "Tab") e.preventDefault();
    e.stopPropagation();
    const modifiers = ["Alt", "Control", "Shift", "Meta"].filter((k) => e.getModifierState(k)).join(" + ") || "None";

    inspected.value = {
      Key: JSON.stringify(e.key),
      Code: e.code,
      Location: String(e.location),
      Modifiers: modifiers,
      Repeat: String(e.repeat),
      Event: e.type,
    };

    events.value = [e.type + " · " + e.code + " · " + modifiers, ...events.value].slice(0, 12);
  }
</script>

<template>
  <div class="stack">
    <button
      class="key-listener"
      @keydown="inspect"
      @keyup="inspect"
    >
      Focus here and press a key
    </button>
    <p class="note">Tab moves focus. Some system shortcuts are reserved by your browser.</p>
    <BrowserMetrics :values="inspected" />
    <code
      v-for="(line, i) in events"
      :key="i"
      >{{ line }}</code
    >
  </div>
</template>

<style scoped>
  .key-listener {
    min-height: 86px;
    justify-content: center;
    border: 1px dashed var(--focus);
    background: var(--tint);
    border-radius: 8px;
  }
</style>
