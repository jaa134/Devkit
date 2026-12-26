<script setup lang="ts">
  import type { ExportFormat } from "~~/lib/images/media";

  const format = defineModel<ExportFormat>("format", { required: true });
  const quality = defineModel<number>("quality", { required: true });
  const { busy, auto = false } = defineProps<{ busy: boolean; auto?: boolean }>();
  const webp = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp");
</script>

<template>
  <label
    >Format<select
      v-model="format"
      :disabled="busy"
    >
      <option value="avif">AVIF</option>
      <option
        v-if="auto"
        value="auto"
      >
        Auto · smallest per image
      </option>
      <option value="jpeg">JPG</option>
      <option value="png">PNG</option>
      <option
        v-if="webp"
        value="webp"
      >
        WebP
      </option>
    </select>
  </label>
  <label v-if="format !== 'png'"
    >Quality · {{ quality }}%<input
      v-model.number="quality"
      type="range"
      min="1"
      max="100"
      :disabled="busy"
    />
  </label>
</template>
