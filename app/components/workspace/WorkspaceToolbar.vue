<script setup lang="ts">
  import { ArrowLeft, X, Plus, Maximize2, Minimize2, Command, Settings2, Link2 } from "@lucide/vue";
  import type { Tool } from "~~/lib/catalog";

  defineProps<{ active?: Tool; favorites: string[]; back: string }>();
  defineEmits<{ back: []; close: [] }>();
  const { partner, tabs, editors, notice, show } = useWorkspace();
  const { focus } = tabs;
  const { linked, compatible } = editors;
  const picker = ref<{ focus(): void }>();
  defineExpose({ focus: () => picker.value?.focus() });
</script>

<template>
  <WorkspaceTabs :active="active" />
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
    <div class="workspace-actions">
      <button
        class="icon-button"
        aria-label="New tab"
        title="Open a tool in a new tab"
        @click="show('tabs')"
      >
        <Plus :size="17" />
      </button>
      <button
        class="icon-button"
        aria-label="Command palette"
        title="Commands (Ctrl or ⌘ Shift P)"
        @click="show('actions')"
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
        @click="show('settings')"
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
  .workspace-actions {
    display: flex;
    align-items: center;
    gap: 3px;
    color: var(--ink);
    margin-left: auto;
  }
  .link[aria-pressed="true"] {
    color: var(--accent);
    background: var(--tint);
    border-color: var(--focus);
  }
  .workspace-actions .icon-button {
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
    .workspace-actions .icon-button {
      width: clamp(28px, 9vw, 36px);
      height: 34px;
    }
    .workspace-actions {
      gap: 0;
    }
    .split-nav .workspace-actions {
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
    .workspace-actions button.link {
      margin-left: auto;
    }
  }
</style>
