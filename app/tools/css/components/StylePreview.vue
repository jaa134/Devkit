<script setup lang="ts">
  const { id } = useToolPanel();
  const { styles, items = 0 } = defineProps<{ styles: Record<string, string>; items?: number }>();

  const css = computed(() =>
    Object.entries(styles)
      .map(([key, value]) => key + ": " + value + ";")
      .join("\n"),
  );
</script>

<template>
  <div class="stack">
    <div
      class="stage"
      :class="id"
    >
      <div
        class="example"
        :style="styles"
      >
        <span
          v-for="i in items"
          :key="i"
          >{{ i }}</span
        >
        <template v-if="id === 'clamp'">The quick brown fox jumps over the lazy dog.</template>
      </div>
    </div>
    <OutputBox
      title="Generated CSS"
      :text="css"
      small
      file="styles.css"
    />
  </div>
</template>

<style scoped>
  .stage {
    min-height: 250px;
  }
  .gradient .example {
    position: absolute;
    inset: 0;
  }
  .shadow {
    background: #56516d;
  }
  .shadow .example,
  .radius .example {
    width: 60%;
    aspect-ratio: 1.32;
    max-width: 270px;
    background: linear-gradient(155deg, #a58bff, #683ddc);
    border-radius: 18px;
  }
  .shadow .example {
    background: #c4bbef;
  }
  .clamp .example {
    font: 620 24px/1.17 var(--display);
    padding: 16px;
    overflow-wrap: anywhere;
  }
  .flex,
  .grid {
    overflow: auto;
    place-items: stretch;
  }
  .flex .example,
  .grid .example {
    min-height: 212px;
  }
  .example span {
    min-width: 28px;
    display: grid;
    place-items: center;
    background: var(--tint);
    border: 1px solid var(--focus);
    color: var(--accent);
    padding: 8px;
    border-radius: 8px;
    font-weight: 650;
  }
  .flex span {
    padding: 20px;
  }
  .flex span:nth-child(2) {
    padding: 32px 18px;
  }
  @container bench (max-width: 680px) {
    .stage {
      min-height: 184px;
    }
    .grid .example,
    .flex .example {
      min-height: 152px;
    }
  }
</style>
