<script setup lang="ts">
  import { X } from "@lucide/vue";
  import { tools, type Tool } from "~~/lib/catalog";

  const props = defineProps<{ tool: Tool; second: string; ratio: number; starred: boolean }>();
  defineEmits<{ close: []; toggle: [] }>();
  provide("tab-id", props.tool.id);
  const { desk } = useWorkspace();
  const pair = computed(() => tools.find((t) => t.id === props.second && t.id !== props.tool.id));
  const panels = computed(() => (pair.value ? [props.tool, pair.value] : [props.tool]));
  const grid = ref<HTMLElement>();

  function resize(value: number) {
    desk.ratio.value = Math.max(30, Math.min(70, Math.round(value)));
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
    :class="{ paired: pair }"
    :style="{ '--portion': ratio + '%' }"
  >
    <section
      v-for="(item, index) in panels"
      :key="item.id"
      class="tool-pane"
      :aria-label="item.title"
    >
      <div class="tool-heading">
        <span
          class="tool-icon"
          :class="item.color"
          ><component
            :is="item.icon"
            :size="26"
        /></span>
        <div>
          <component :is="index ? 'h2' : 'h1'">{{ item.title }}</component>
          <p v-if="!pair">{{ item.description }}</p>
        </div>
        <StarButton
          v-if="!index"
          :tool="item"
          :saved="starred"
          @click="$emit('toggle')"
        />
        <button
          v-else
          class="icon-button close-pane"
          :aria-label="'Close ' + item.title + ' panel'"
          title="Close second panel"
          @click="$emit('close')"
        >
          <X :size="17" />
        </button>
      </div>
      <ToolBench
        :tool="item"
        :secondary="!!index"
      />
    </section>
    <div
      v-if="pair"
      class="divider"
      tabindex="0"
      role="separator"
      aria-label="Resize split panels"
      aria-orientation="vertical"
      :aria-valuenow="ratio"
      aria-valuemin="30"
      aria-valuemax="70"
      title="Drag to resize. Double-click to reset."
      @pointerdown="($event.currentTarget as HTMLElement).setPointerCapture($event.pointerId)"
      @pointermove="move"
      @dblclick="resize(50)"
      @keydown.left.prevent="resize(ratio - 5)"
      @keydown.right.prevent="resize(ratio + 5)"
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
