<script setup lang="ts">
  import { Star } from "@lucide/vue";
  import type { Tool } from "~~/lib/catalog";

  const props = defineProps<{ tool: Tool; saved: boolean }>();

  const label = computed(() =>
    props.saved ? "Remove " + props.tool.title + " from favorites" : "Add " + props.tool.title + " to favorites",
  );
</script>

<template>
  <button
    type="button"
    class="star icon-button"
    :class="{ saved }"
    :aria-pressed="saved"
    :aria-label="label"
    :title="label"
  >
    <Star
      :size="18"
      :fill="saved ? 'currentColor' : 'none'"
    />
  </button>
</template>
