<script setup lang="ts">
  import { ArrowLeft, X, Plus, Maximize2, Minimize2, Command, Settings2, Link2 } from "@lucide/vue";
  import { tools, type Tool } from "~~/lib/catalog";

  const props = defineProps<{ active?: Tool; favorites: string[]; back: string }>();
  defineEmits<{ back: []; close: [] }>();
  const { partner, desk } = useWorkspace();
  const { tabs, linked, focus, compatible, notice } = desk;
  const picker = ref<{ focus(): void }>();
  const openTools = computed(() => tabs.value.map((id) => tools.find((t) => t.id === id)!));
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

  defineExpose({ focus: () => picker.value?.focus() });
</script>

<template>
  <div
    v-if="tabs.length > 1"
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
        @click="desk.open(t.id)"
      >
        {{ t.title }}</button><button
        :aria-label="'Close ' + t.title + ' tab'"
        @click="desk.close(t.id)"
      >
        <X :size="13" />
      </button>
    </div>
  </div>
  <div
    v-if="active"
    class="row apart tool-nav"
    :class="{ 'split-nav': partner }"
  >
    <button
      class="back"
      :aria-label="back"
      :title="back"
      @click="$emit('back')"
    >
      <ArrowLeft :size="16" /><span>{{ back }}</span>
    </button>
    <div class="desk-actions">
      <button
        class="icon-button"
        aria-label="New tab"
        title="Open a tool in a new tab"
        @click="desk.show('tabs')"
      >
        <Plus :size="17" />
      </button>
      <button
        class="icon-button"
        aria-label="Command palette"
        title="Commands (Ctrl or ⌘ Shift P)"
        @click="desk.show('actions')"
      >
        <Command :size="16" />
      </button>
      <button
        class="icon-button"
        :aria-label="focus ? 'Exit focus mode' : 'Focus mode'"
        :title="focus ? 'Exit focus mode' : 'Focus mode'"
        @click="focus = !focus"
      >
        <Minimize2
          v-if="focus"
          :size="16"
        /><Maximize2
          v-else
          :size="16"
        />
      </button>
      <button
        class="icon-button"
        aria-label="Workspace settings"
        title="Editor settings and saved layouts"
        @click="desk.show('settings')"
      >
        <Settings2 :size="17" />
      </button>
      <button
        v-if="partner && (linked || compatible)"
        class="btn link"
        :aria-pressed="linked"
        :title="
          linked
            ? 'Stop updating the second editor'
            : 'Replace the second input with the first output and keep it updated'
        "
        @click="linked = !linked"
      >
        <Link2 :size="14" />{{ linked ? "Unlink" : "Live link" }}
      </button>
    </div>
    <div class="split-controls">
      <SplitPicker
        ref="picker"
        v-model="partner"
        :primary="active"
        :favorites="favorites"
      />
      <button
        v-if="partner"
        class="btn close-split"
        aria-label="Close split view"
        title="Close split view (Esc)"
        @click="$emit('close')"
      >
        <X :size="15" />Close split
      </button>
    </div>
  </div>
  <p
    v-if="notice"
    class="status"
    role="status"
  >
    {{ notice }} <button @click="notice = ''">Dismiss</button>
  </p>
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
  .tab,
  .desk-actions {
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
  .tab.current,
  .link[aria-pressed="true"] {
    color: var(--accent);
    background: var(--tint);
    border-color: var(--focus);
  }
  .desk-actions {
    color: var(--ink);
    margin-left: auto;
  }
  .desk-actions .icon-button {
    width: 30px;
    height: 30px;
  }
  .status {
    color: var(--ink);
    font-size: 13px;
    margin: 4px 0 12px;
  }
  .status button {
    color: var(--accent);
  }
  @media (max-width: 640px) {
    .tool-nav {
      gap: 5px;
    }
    .tool-nav .back {
      min-height: 36px;
      justify-content: center;
      min-width: 30px;
    }
    .tool-nav:not(.split-nav) .back span {
      display: none;
    }
    .desk-actions .icon-button {
      width: clamp(28px, 9vw, 36px);
      height: 34px;
    }
    .desk-actions {
      gap: 0;
    }
    .split-nav .desk-actions {
      order: 3;
      width: 100%;
      margin: 0;
    }
    .tool-nav .back {
      max-width: calc(100% - 137px);
    }
    .split-nav .back {
      max-width: calc(100% - 223px);
    }
    .desk-actions button.link {
      margin-left: auto;
    }
  }
</style>
