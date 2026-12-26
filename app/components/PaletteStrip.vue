<script setup lang="ts">
  defineProps<{ colors: string[] }>();
</script>

<template>
  <div class="swatches">
    <div
      v-for="(hex, i) in colors"
      :key="i"
      class="swatch"
    >
      <div
        class="sample"
        :style="{ background: hex }"
      />
      <CopyButton
        :text="hex"
        :label="hex"
      />
    </div>
  </div>
</template>
