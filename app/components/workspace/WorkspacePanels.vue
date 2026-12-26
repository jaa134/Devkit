<script setup lang="ts">
  import { X } from "@lucide/vue";
  import { toolById, type Tool } from "~~/lib/catalog";

  const props = defineProps<{ tool: Tool; second: string; starred: boolean }>();
  defineEmits<{ close: []; toggle: [] }>();
  const { ratio } = useWorkspace().tabs;
  const pair = computed(() => (props.second === props.tool.id ? undefined : toolById(props.second)));
  const panels = computed(() => (pair.value ? [props.tool, pair.value] : [props.tool]));
</script>

<template>
  <SplitView
    v-model:ratio="ratio"
    :paired="!!pair"
  >
    <section
      v-for="(item, index) in panels"
      :key="item.id"
      class="tool-pane"
      :class="item.color"
      :aria-label="item.title"
    >
      <div class="tool-heading">
        <span
          class="tool-icon"
          :class="item.color"
          ><component
            :is="item.icon"
            :size="26"
        /></span>
        <div class="tool-title">
          <component :is="index ? 'h2' : 'h1'">{{ item.title }}</component>
          <p v-if="!pair">{{ item.description }}</p>
        </div>
        <FavoriteButton
          v-if="!index"
          :tool="item"
          :saved="starred"
          @click="$emit('toggle')"
        />
        <button
          v-else
          class="icon-button close-pane"
          :aria-label="'Close ' + item.title + ' panel'"
          title="Close second panel"
          @click="$emit('close')"
        >
          <X :size="17" />
        </button>
      </div>
      <ToolRenderer
        :id="item.id"
        :tab="tool.id"
      /></section
  ></SplitView>
</template>
