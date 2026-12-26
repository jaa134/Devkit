<script setup lang="ts">
  import { headings } from "~~/lib/seo";

  const input = useTextInput("<h1>Devkit</h1>\n<h2>Tools</h2>\n<h3>Image tools</h3>\n<h2>Resources</h2>");
  const levels = computed(() => headings(input.value));
</script>

<template>
  <div class="twin">
    <EditorBox
      v-model="input"
      title="HTML"
      accept=".html,.htm"
    />
    <div class="stack">
      <strong>Outline · {{ levels.length }} headings</strong>
      <p
        v-if="!levels.some((h) => h.level === 1)"
        class="error"
      >
        No H1 found.
      </p>
      <div
        v-for="(h, i) in levels"
        :key="i"
        class="outline"
        :style="{ paddingLeft: (h.level - 1) * 12 + 'px' }"
      >
        <span class="tag">H{{ h.level }}</span> {{ h.label || "—" }}
        <p
          v-for="issue in h.issues"
          :key="issue"
          class="error"
        >
          {{ issue }}
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .tag {
    background: var(--bg);
    padding: 4px 7px;
    border-radius: 4px;
  }
  .outline {
    padding-block: 7px;
    border-bottom: 1px solid var(--line);
    overflow-wrap: anywhere;
  }
</style>
