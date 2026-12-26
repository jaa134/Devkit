<script setup lang="ts">
  const props = defineProps<{ paired: boolean }>();
  const ratio = defineModel<number>("ratio", { required: true });
  const grid = ref<HTMLElement>();

  // Keep room for a 300px pane and half of the divider.
  const minSide = 300 + 8;
  const minimum = ref(30);
  const portion = computed(() => clamp(ratio.value));

  onMounted(() => {
    const observer = new ResizeObserver(([box]) => {
      if (box?.contentRect.width)
        minimum.value = Math.min(50, Math.max(30, Math.ceil((100 * minSide) / box.contentRect.width)));
    });

    observer.observe(grid.value!);
    onBeforeUnmount(() => observer.disconnect());
  });

  function clamp(value: number) {
    return Math.max(minimum.value, Math.min(100 - minimum.value, Math.round(value)));
  }

  function resize(value: number) {
    ratio.value = clamp(value);
  }

  function move(e: PointerEvent) {
    if (!(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId) || !grid.value) return;
    const rect = grid.value.getBoundingClientRect();
    resize(((e.clientX - rect.left) * 100) / rect.width);
  }
</script>

<template>
  <div
    ref="grid"
    class="workspace-grid"
    :class="{ paired: props.paired }"
    :style="{ '--portion': portion + '%' }"
  >
    <slot />
    <div
      v-if="props.paired"
      class="divider"
      tabindex="0"
      role="separator"
      aria-label="Resize split panels"
      aria-orientation="vertical"
      :aria-valuenow="portion"
      :aria-valuemin="minimum"
      :aria-valuemax="100 - minimum"
      title="Drag to resize. Double-click to reset."
      @pointerdown="($event.currentTarget as HTMLElement).setPointerCapture($event.pointerId)"
      @pointermove="move"
      @dblclick="resize(50)"
      @keydown.left.prevent="resize(portion - 5)"
      @keydown.right.prevent="resize(portion + 5)"
      @keydown.home.prevent="resize(30)"
      @keydown.end.prevent="resize(70)"
    />
  </div>
</template>

<style scoped>
  .workspace-grid {
    position: relative;
  }
  .divider {
    display: none;
  }
  @media (min-width: 931px) {
    .workspace-grid.paired {
      grid-template-columns: minmax(0, calc(var(--portion) - 8px)) minmax(0, 1fr);
      gap: 16px;
    }
    .divider {
      position: absolute;
      top: 0;
      bottom: 0;
      left: calc(var(--portion) - 8px);
      width: 16px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      cursor: col-resize;
      touch-action: none;
    }
    .divider:after {
      content: "";
      background: var(--line);
      border-radius: 4px;
      width: 4px;
      height: 54px;
      margin-top: 165px;
      position: sticky;
      top: 140px;
    }
    .divider:is(:hover, :focus-visible, :active):after {
      background: var(--accent);
    }
  }
</style>
