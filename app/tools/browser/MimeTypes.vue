<script setup lang="ts">
  async function load() {
    const { default: mime } = await import("mime-db");

    return Object.entries(mime).map(([key, data]) => [
      key,
      data.extensions?.map((x) => "." + x).join(", ") || "—",
      data.charset || "—",
    ]);
  }
</script>

<template>
  <ReferenceTable
    :columns="['MIME type', 'Extensions', 'Character set']"
    topic="extensions and media types"
    placeholder=".webp, font, json…"
    :load="load"
  />
</template>
