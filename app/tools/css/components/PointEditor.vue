<script setup lang="ts">
  defineProps<{ handles: number[][] }>();
  const emit = defineEmits<{ move: [index: number, x: number, y: number] }>();
  const surface = ref<SVGSVGElement>();
  const handle = ref(-1);

  function drag(e: PointerEvent) {
    if (handle.value < 0 || !surface.value) return;
    const rect = surface.value.getBoundingClientRect();
    const unit = (n: number) => Math.round(Math.min(1, Math.max(0, n)) * 100) / 100;
    const x = unit((((e.clientX - rect.left) / rect.width) * 120 - 10) / 100);
    const y = unit((((e.clientY - rect.top) / rect.height) * 120 - 10) / 100);
    emit("move", handle.value, x, y);
  }

  function grab(index: number, e: PointerEvent) {
    handle.value = index;
    surface.value?.setPointerCapture(e.pointerId);
  }
</script>

<template>
  <svg
    ref="surface"
    class="plot"
    viewBox="-10 -10 120 120"
    @pointermove="drag"
    @lostpointercapture="handle = -1"
  >
    <rect
      width="100"
      height="100"
      fill="var(--bg)"
      stroke="var(--line)"
      stroke-width=".5"
    />
    <slot />
    <circle
      v-for="(pt, i) in handles"
      :key="i"
      :cx="pt[0]! * 100"
      :cy="pt[1]! * 100"
      r="3.2"
      fill="var(--good)"
      stroke="#262632"
      stroke-width=".8"
      @pointerdown.prevent="grab(i, $event)"
    />
  </svg>
</template>

<style scoped>
  .plot {
    max-width: 255px;
    width: 100%;
    touch-action: none;
    justify-self: center;
  }
  .plot circle {
    cursor: grab;
  }
</style>
