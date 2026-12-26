<script setup lang="ts">
  const version = ref("");

  async function load() {
    const { default: data } = await import("~~/lib/browser/support.json");
    version.value = data.version;
    return data.rows;
  }
</script>

<template>
  <ReferenceTable
    :columns="['Feature', 'Chrome', 'Firefox', 'Safari', 'iOS', 'Edge']"
    topic="features"
    placeholder="grid, webp, clipboard, Array.map…"
    :load="load"
    linked
  >
    <p class="note">
      MDN browser compatibility data {{ version }}. Values indicate first supported versions. * indicates a condition or
      partial support. Select a feature for full details on MDN.
    </p>
  </ReferenceTable>
</template>
