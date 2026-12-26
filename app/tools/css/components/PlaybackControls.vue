<script setup lang="ts">
  import { Play } from "@lucide/vue";

  const speed = defineModel<number>({ required: true });
  const emit = defineEmits<{ replay: [] }>();
</script>

<template>
  <label
    >Duration · {{ speed }}ms<input
      v-model.number="speed"
      type="range"
      min="100"
      max="3000"
      step="50"
    />
  </label>
  <button
    class="btn primary"
    @click="emit('replay')"
  >
    <Play :size="14" />Replay
  </button>
</template>
