<script setup lang="ts">
  defineProps<{ bounds: { width: number; height: number }; dimension: (key: "width" | "height", e: Event) => void }>();
</script>

<template>
  <div class="fields">
    <label
      >Width (px)<input
        type="number"
        min="1"
        :value="bounds.width"
        @input="dimension('width', $event)"
        @change="dimension('width', $event)"
      />
    </label>
    <label
      >Height (px)<input
        type="number"
        min="1"
        :value="bounds.height"
        @input="dimension('height', $event)"
        @change="dimension('height', $event)"
      />
    </label>
  </div>
</template>
