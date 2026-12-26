<script setup lang="ts">
  import type { Tool } from "~~/lib/catalog";

  const { tool, secondary = false } = defineProps<{ tool: Tool; secondary?: boolean }>();
  markPanel(secondary);
  provide("tool-id", tool.id);
  const id = tool.id;
</script>

<template>
  <div class="bench">
    <LazyRecordTools
      v-if="['patch', 'jsonlines', 'tablemd'].includes(id)"
      :id="id"
    />
    <LazyPaletteTools
      v-else-if="['mixer', 'matrix'].includes(id)"
      :id="id"
    />
    <LazyGeometryTools
      v-else-if="['ratio', 'transform', 'pattern'].includes(id)"
      :id="id"
    />
    <LazyNumberFormatter v-else-if="id === 'intl'" />
    <LazyDataTools
      v-else-if="['schema', 'jsonpath', 'zod', 'i18n'].includes(id)"
      :id="id"
    />
    <LazyInspectorTools
      v-else-if="['specificity', 'variables', 'audit'].includes(id)"
      :id="id"
    />
    <LazyIconLibrary v-else-if="id === 'icons'" />
    <LazyFontPairing v-else-if="id === 'fonts'" />
    <LazyCsvEditor v-else-if="id === 'csv'" />
    <LazySizeAnalyzer v-else-if="id === 'bundle'" />
    <LazyWatermarkEditor v-else-if="id === 'watermark'" />
    <LazyPrettyTools
      v-else-if="['pretty', 'sql', 'types', 'tree'].includes(id)"
      :id="id"
    />
    <LazySourceTools
      v-else-if="['jsx', 'optimize', 'component', 'mock'].includes(id)"
      :id="id"
    />
    <LazyMediaTools
      v-else-if="
        ['remove', 'batch', 'compare', 'pixeldiff', 'responsive', 'sprite', 'exif', 'vision', 'filter'].includes(id)
      "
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
