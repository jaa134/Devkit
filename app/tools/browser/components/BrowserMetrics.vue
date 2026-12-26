<script setup lang="ts">
  defineProps<{ values: Record<string, string | number> }>();
</script>

<template>
  <div class="fields">
    <div
      v-for="(text, name) in values"
      :key="name"
      class="metric"
    >
      <strong>{{ name }}</strong>
      <p>{{ text }}</p>
    </div>
  </div>
</template>

<style scoped>
  .metric p {
    font-size: 15px;
    color: var(--text);
    margin-top: 5px;
  }
</style>
