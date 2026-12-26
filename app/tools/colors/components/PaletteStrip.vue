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

<style scoped>
  .swatches {
    gap: 7px;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 112px), 1fr));
  }
  .swatches .swatch {
    padding: 0;
    gap: 5px;
    border: 0;
  }
  .swatch .sample {
    height: 84px;
  }
  @container bench (max-width:680px) {
    .swatches {
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 135px), 1fr));
    }
    .swatches .swatch {
      grid-template-columns: 1fr auto;
      align-items: center;
    }
    .swatch .sample {
      height: 36px;
    }
    .swatch .btn.copy {
      font-size: 12px;
      padding-inline: 6px;
    }
  }
</style>
