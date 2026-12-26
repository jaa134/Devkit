<script setup lang="ts">
  import type { Tool } from "~~/lib/catalog";

  defineProps<{ tool: Tool; focused: boolean; saved: boolean }>();
  defineEmits<{ open: []; favorite: [] }>();
</script>

<template>
  <article
    class="tool-card"
    :class="{ focused }"
  >
    <button
      class="open-tool"
      @click="$emit('open')"
    >
      <span
        class="tool-icon"
        :class="tool.color"
        ><component
          :is="tool.icon"
          :size="20"
          :stroke-width="1.7"
      /></span>
      <span class="card-copy"
        ><strong>{{ tool.title }}</strong
        ><span>{{ tool.description }}</span></span
      >
    </button>
    <FavoriteButton
      :tool="tool"
      :saved="saved"
      @click="$emit('favorite')"
    />
  </article>
</template>
