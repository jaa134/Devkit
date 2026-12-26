<script setup lang="ts">
  defineProps<{ title: string; url: string; description: string }>();
</script>

<template>
  <div class="result">
    <slot />
    <div>
      <small>{{ url }}</small>
      <h3>{{ title }}</h3>
      <p class="note">{{ description }}</p>
    </div>
  </div>
</template>

<style scoped>
  .result {
    background: var(--bg);
    overflow: hidden;
    border-radius: 10px;
    border: 1px solid var(--line);
  }
  .result :slotted(img) {
    display: block;
    width: 100%;
    max-height: 225px;
    object-fit: cover;
  }
  .result div {
    padding: 13px;
    overflow-wrap: anywhere;
  }
  .result h3 {
    margin: 5px 0;
    font-size: 17px;
  }
  .result small {
    color: var(--quiet);
  }
</style>
