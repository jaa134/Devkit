<script setup lang="ts">
  import { X } from "@lucide/vue";
  import type { Tool } from "~~/lib/catalog";

  const props = defineProps<{ active?: Tool }>();
  const { tabs } = useWorkspace();
  const { openTools } = tabs;
  const tabBar = ref<HTMLElement>();

  watch(
    () => props.active,
    () => {
      nextTick(() => {
        const item = tabBar.value?.querySelector<HTMLElement>(".current");
        if (item && tabBar.value)
          tabBar.value.scrollLeft = item.offsetLeft + item.offsetWidth / 2 - tabBar.value.clientWidth / 2;
      });
    },
    { immediate: true },
  );
</script>

<template>
  <div
    v-if="openTools.length > 1"
    ref="tabBar"
    class="tab-list"
    aria-label="Open tools"
    role="group"
  >
    <div
      v-for="t in openTools"
      :key="t.id"
      class="tab"
      :class="{ current: t.id === active?.id }"
    >
      <button
        :aria-pressed="t.id === active?.id"
        @click="tabs.open(t.id)"
      >
        {{ t.title }}</button><button
        :aria-label="'Close ' + t.title + ' tab'"
        @click="tabs.close(t.id)"
      >
        <X :size="13" />
      </button>
    </div>
  </div>
</template>

<style scoped>
  .tab-list {
    position: relative;
    display: flex;
    gap: 5px;
    overflow: auto;
    padding: 3px 0 9px;
    margin-bottom: 4px;
  }
  .tab {
    display: flex;
    align-items: center;
    gap: 3px;
  }
  .tab {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: 7px;
    color: var(--quiet);
    font-size: 12px;
    white-space: nowrap;
  }
  .tab button {
    display: flex;
    padding: 6px 9px;
  }
  .tab.current {
    color: var(--accent);
    background: var(--tint);
    border-color: var(--focus);
  }
</style>
