<script setup lang="ts">
  import { normalizeHex, scale } from "~~/lib/colors";

  const color = ref("#7654F5");
  const colors = computed(() => scale(color.value));

  useIncoming(async ([file]) => {
    if (file) color.value = normalizeHex(await file.text()) ?? color.value;
  });
</script>

<template>
  <div class="stack">
    <ColorField
      v-model="color"
      label="Base color"
    />
    <PaletteStrip :colors="colors" />
    <PaletteExport :colors="colors" />
  </div>
</template>
