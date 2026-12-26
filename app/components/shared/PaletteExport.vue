<script setup lang="ts">
  import { tokenOutput } from "~~/lib/css/design";

  const props = defineProps<{ colors: string[] }>();
  const mode = ref("CSS");

  const text = computed(() =>
    tokenOutput(
      props.colors.map((hex, i) => ({ key: "color-" + (i + 1), value: hex.toUpperCase() })),
      mode.value,
    ),
  );
</script>

<template>
  <div
    v-if="colors.length"
    class="stack output"
  >
    <div class="row apart">
      <select
        v-model="mode"
        aria-label="Palette format"
      >
        <option value="CSS">CSS variables</option>
        <option>JSON</option>
        <option>Tailwind v4</option>
      </select>
      <OutputActions
        :text="text"
        :file="mode === 'JSON' ? 'palette.json' : 'palette.css'"
      />
    </div>
    <pre
      class="code-block"
      tabindex="0"
      >{{ text }}</pre>
  </div>
</template>

<style scoped>
  .bench .row select {
    width: auto;
  }
</style>
