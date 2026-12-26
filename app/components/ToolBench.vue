<script setup lang="ts">
  import type { Tool } from "~~/lib/catalog";

  const { tool, secondary = false } = defineProps<{ tool: Tool; secondary?: boolean }>();
  markPanel(secondary);
  provide("tool-id", tool.id);
  const id = tool.id;
</script>

<template>
  <div class="bench">
    <LazyPrettyTools
      v-if="['pretty', 'sql', 'types', 'tree'].includes(id)"
      :id="id"
    />
    <LazySourceTools
      v-else-if="['jsx', 'optimize', 'component', 'mock'].includes(id)"
      :id="id"
    />
    <LazyMediaTools
      v-else-if="['remove', 'batch', 'compare', 'responsive', 'sprite', 'exif', 'vision', 'filter'].includes(id)"
      :id="id"
    />
    <LazyFontTools v-else-if="id === 'font'" />
    <LazyDesignTools
      v-else-if="['bezier', 'animation', 'glass', 'clip', 'scale', 'tokens', 'button'].includes(id)"
      :id="id"
    />
    <LazyBrowserTools
      v-else-if="tool.group === 'browser'"
      :id="id"
    />
    <LazySeoTools
      v-else-if="tool.group === 'seo'"
      :id="id"
    />
    <LazyImageTools
      v-else-if="(tool.group === 'images' && id !== 'svg') || id === 'extract'"
      :id="id"
    />
    <LazyColorTools
      v-else-if="tool.group === 'colors'"
      :id="id"
    />
    <LazyStyleTools
      v-else-if="tool.group === 'css'"
      :id="id"
    />
    <LazyDiffChecker v-else-if="id === 'diff'" />
    <LazyCodeTools
      v-else-if="tool.group === 'code' || id === 'svg'"
      :id="id"
    />
    <LazyTextTools
      v-else-if="tool.group === 'text'"
      :id="id"
    />
    <LazyConvertTools
      v-else
      :id="id"
    />
  </div>
</template>
