<script setup lang="ts">
  async function load() {
    const { default: codes } = await import("~~/lib/status.json");
    return Object.entries(codes);
  }
</script>

<template>
  <ReferenceTable
    :columns="['Code', 'Status']"
    topic="response codes"
    placeholder="404, redirect…"
    :load="load"
  />
</template>
