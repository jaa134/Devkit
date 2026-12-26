<script setup lang="ts">
  import { message } from "~~/lib/shared/files";

  const { input } = defineProps<{ input: string }>();
  const error = defineModel<string>("error", { required: true });
  const filter = ref("");
  const all = ref(false);
  const parsed = shallowRef<unknown>();

  watch(
    () => input,
    (text, _, cleanup) => {
      error.value = "";
      parsed.value = undefined;
      if (!text.trim()) return;

      const timer = setTimeout(() => {
        try {
          parsed.value = JSON.parse(text);
        } catch (e) {
          error.value = message(e);
        }
      }, 140);

      cleanup(() => clearTimeout(timer));
    },
    { immediate: true },
  );
</script>

<template>
  <div class="stack">
    <div class="row apart">
      <strong>JSON tree</strong>
      <button
        class="btn"
        @click="all = !all"
      >
        {{ all ? "Collapse all" : "Expand all" }}
      </button>
    </div>
    <input
      v-model.trim="filter"
      placeholder="Search keys and values"
      aria-label="Search JSON"
    />
    <div class="tree">
      <JsonTreeBranch
        v-if="parsed !== undefined"
        :key="input"
        label="$"
        path="$"
        :depth="0"
        :value="parsed"
        :filter="filter.toLowerCase()"
        :all="all"
      />
    </div>
  </div>
</template>

<style scoped>
  .tree {
    overflow: auto;
    max-height: 500px;
    padding: 12px;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 9px;
  }
</style>
