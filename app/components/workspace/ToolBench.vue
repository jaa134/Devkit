<script setup lang="ts">
  import { toolViews } from "~/tools";
  import type { ToolId } from "~~/lib/catalog";

  const { id, tab } = defineProps<{ id: ToolId; tab: ToolId }>();
  installToolPanel(tab, id);
</script>

<template>
  <div class="bench">
    <component :is="toolViews[id]" />
  </div>
</template>
