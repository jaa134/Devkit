<script setup lang="ts">
  import { colorValues } from "~~/lib/colors";

  const props = defineProps<{ color: string }>();
  const values = computed(() => colorValues(props.color));
</script>

<template>
  <div class="twin">
    <div class="stack">
      <slot />
      <div class="stage checkers color-stage">
        <div :style="{ background: values?.HEX }" />
      </div>
      <slot name="image" />
    </div>
    <div
      v-if="values"
      class="stack"
    >
      <OutputBox
        v-for="(text, label) in values"
        :key="label"
        :text="text"
        :title="label"
        inline
      />
    </div>
    <p
      v-else
      class="error"
    >
      Enter a valid CSS color, such as #7555FF or rgb(117 85 255).
    </p>
  </div>
</template>

<style scoped>
  .color-stage {
    padding: 0;
    min-height: 156px;
  }
  .color-stage div {
    position: absolute;
    inset: 0;
  }
</style>
