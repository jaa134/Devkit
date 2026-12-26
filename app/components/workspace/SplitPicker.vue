<script setup lang="ts">
  import { Columns2, ChevronDown, Search, Check, Star } from "@lucide/vue";
  import { categories, type Tool } from "~~/lib/catalog";
  import { splitOptions } from "~~/lib/catalog/pairings";

  const props = defineProps<{ primary: Tool; favorites: string[] }>();
  const partner = defineModel<string>({ required: true });
  const trigger = ref<HTMLButtonElement>();
  const menu = ref<HTMLElement>();
  const panel = ref<HTMLElement>();
  const search = ref<HTMLInputElement>();
  const open = ref(false);
  const query = ref("");
  const cursor = ref(0);

  const rows = computed(() => splitOptions(props.primary, partner.value, props.favorites, query.value));

  function focus() {
    trigger.value?.focus({ preventScroll: true });
  }

  defineExpose({ focus });

  function dismiss() {
    open.value = false;
    focus();
  }

  function toggle() {
    if (open.value) return dismiss();
    query.value = "";
    cursor.value = 0;
    open.value = true;
    nextTick(() => search.value?.focus({ preventScroll: true }));
  }

  function choose(index: number) {
    const row = rows.value[index];
    if (!row) return;
    partner.value = row.tool.id;
    dismiss();
  }

  function step(by: number) {
    const length = rows.value.length;
    if (!length) return;
    cursor.value = (cursor.value + by + length) % length;
    nextTick(() => menu.value?.querySelector(".highlight")?.scrollIntoView({ block: "nearest" }));
  }

  function outside(event: Event) {
    const target = event.target as Node;
    if (open.value && !panel.value?.contains(target) && !trigger.value?.contains(target)) open.value = false;
  }

  watch(query, () => {
    cursor.value = 0;
    if (menu.value) menu.value.scrollTop = 0;
  });

  watch(
    () => props.primary.id,
    () => {
      open.value = false;
    },
  );

  onMounted(() => {
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
  });

  onUnmounted(() => {
    document.removeEventListener("pointerdown", outside);
    document.removeEventListener("focusin", outside);
  });
</script>

<template>
  <button
    ref="trigger"
    type="button"
    class="btn split-trigger"
    :aria-expanded="open"
    aria-haspopup="dialog"
    :aria-label="partner ? 'Change tool in second panel' : 'Split view'"
    @click="toggle"
  >
    <Columns2 :size="15" />
    <span v-if="partner">Change<span class="wide"> tool</span></span>
    <span v-else>Split view</span>
    <ChevronDown
      class="caret"
      :size="14"
    />
  </button>
  <div
    v-if="open"
    ref="panel"
    role="dialog"
    aria-label="Choose a second tool"
    class="picker"
    @keydown.esc.stop.prevent="dismiss"
  >
    <div class="picker-search">
      <Search :size="16" />
      <input
        ref="search"
        v-model="query"
        role="combobox"
        aria-autocomplete="list"
        aria-label="Search second tool"
        aria-controls="pair-options"
        :aria-expanded="open"
        :aria-activedescendant="rows[cursor] ? 'option-' + rows[cursor]?.tool.id : undefined"
        placeholder="Find a second tool…"
        @keydown.down.prevent="step(1)"
        @keydown.up.prevent="step(-1)"
        @keydown.enter.prevent="choose(cursor)"
      />
      <kbd>Esc</kbd>
    </div>
    <div
      id="pair-options"
      ref="menu"
      role="listbox"
      aria-label="Available tools"
      class="options"
    >
      <template
        v-for="({ tool, section, favorite }, i) in rows"
        :key="tool.id"
      >
        <div
          v-if="rows[i - 1]?.section !== section"
          class="group"
          aria-hidden="true"
        >
          {{ section }}
        </div>
        <button
          :id="'option-' + tool.id"
          type="button"
          tabindex="-1"
          role="option"
          :aria-label="tool.title + ' ' + categories[tool.group].name"
          :aria-selected="tool.id === partner"
          :class="{ highlight: cursor === i }"
          @pointermove="cursor = i"
          @mousedown.prevent
          @click="choose(i)"
        >
          <span
            class="tool-icon"
            :class="tool.color"
            ><component
              :is="tool.icon"
              :size="15"
          /></span>
          {{ tool.title }}
          <Check
            v-if="tool.id === partner"
            class="indicator"
            :size="16"
          />
          <Star
            v-else-if="favorite"
            class="indicator"
            :size="13"
          />
          <span
            v-else
            class="category"
            >{{ categories[tool.group].name }}</span
          >
        </button>
      </template>
      <p
        v-if="!rows.length"
        role="status"
      >
        No matching tools. Try a name, format or category.
      </p>
    </div>
  </div>
</template>

<style scoped>
  .split-trigger {
    min-height: 32px;
    padding: 6px 10px;
    font-size: 13px;
    color: var(--text);
    gap: 8px;
  }
  .split-trigger[aria-expanded="true"] {
    border-color: var(--focus);
    background: var(--tint);
  }
  .split-trigger[aria-expanded="true"] .caret {
    transform: rotate(180deg);
  }
  .split-trigger svg:first-child,
  .indicator {
    color: var(--accent);
  }
  .caret {
    color: var(--quiet);
  }
  .picker {
    position: absolute;
    z-index: 10;
    right: 0;
    top: calc(100% + 7px);
    width: min(346px, calc(100vw - 26px));
    border: 1px solid #393a43;
    border-radius: 12px;
    background: var(--panel);
    box-shadow: 0 14px 42px #0008;
    overflow: hidden;
  }
  .picker-search {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 11px 13px;
    color: var(--quiet);
    border-bottom: 1px solid var(--line);
  }
  .picker-search input {
    color: var(--text);
    font-size: 14px;
    background: transparent;
    border: 0;
    outline: none;
    flex: 1;
    min-width: 0;
    padding: 0;
  }
  .options {
    padding: 5px;
    max-height: min(390px, calc(100dvh - 190px));
    overflow: auto;
    overscroll-behavior: contain;
  }
  .group {
    font-size: 11px;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    font-weight: 650;
    color: var(--quiet);
    padding: 10px 9px 6px;
  }
  .options button {
    width: 100%;
    text-align: left;
    justify-content: flex-start;
    padding: 6px 9px;
    gap: 10px;
    font-weight: 550;
    font-size: 13px;
    color: var(--text);
    border-radius: 7px;
  }
  .options .highlight {
    background: var(--tint);
  }
  .options .tool-icon {
    width: 25px;
    height: 25px;
    border-radius: 6px;
  }
  .options p {
    padding: 18px;
    font-size: 13px;
    color: var(--quiet);
  }
  .category,
  .indicator {
    margin-left: auto;
  }
  .category {
    color: var(--quiet);
    font-size: 11.5px;
    font-weight: 450;
  }
  @media (max-width: 700px) {
    .split-trigger {
      padding: 7px;
      min-height: 36px;
      gap: 5px;
    }
    .wide,
    .picker-search kbd,
    .category {
      display: none;
    }
    .picker-search input {
      font-size: 16px;
    }
    .options button {
      min-height: 42px;
    }
  }
</style>
