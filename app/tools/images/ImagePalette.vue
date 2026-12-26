<script setup lang="ts">
  import { extractColors } from "~~/lib/images/canvas";
  import { useImageSource } from "./useImageSource";

  const image = useImageSource();
  const count = ref(6);
  const colors = computed(() => (image.source ? extractColors(image.source, count.value) : []));
</script>

<template>
  <ImageWorkspace :image="image">
    <label
      >Number of colors · {{ count
      }}<input
        v-model.number="count"
        type="range"
        min="2"
        max="12"
      />
    </label>
    <p class="note">Transparent pixels are skipped. Simple graphics may contain fewer distinct colors.</p>
    <CopyButton
      :text="colors.join(', ')"
      label="Copy all colors"
    />
    <template #extra>
      <PaletteStrip :colors="colors" />
      <PaletteExport :colors="colors" />
    </template>
  </ImageWorkspace>
</template>
