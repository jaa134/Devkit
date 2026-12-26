<script setup lang="ts">
  const input = useTextInput("");

  const stats = computed(() => {
    const text = input.value;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;

    return {
      Words: words,
      Characters: [...text].length,
      "Without spaces": [...text.replace(/\s/g, "")].length,
      Lines: text ? text.split("\n").length : 0,
      "Reading time": Math.ceil(words / 220) + " min",
      Bytes: new TextEncoder().encode(text).length,
    };
  });
</script>

<template>
  <div class="stack">
    <div class="stack">
      <EditorBox
        v-model="input"
        accept="text/*,.md"
      />
      <div class="fields stats">
        <div
          v-for="(n, key) in stats"
          :key="key"
          class="metric"
        >
          <b>{{ n }}</b>{{ key }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  @container bench (min-width:300px) and (max-width:680px) {
    .bench .fields.stats {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 7px;
    }
    .stats .metric {
      font-size: 12px;
      padding: 8px;
    }
    .stats .metric b {
      font-size: 18px;
    }
  }
</style>
