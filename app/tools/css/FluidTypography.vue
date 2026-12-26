<script setup lang="ts">
  const font = reactive({ min: 16, max: 40, from: 360, to: 1280 });

  const clamp = computed(() => {
    if (
      !Object.values(font).every(Number.isFinite) ||
      font.from >= font.to ||
      font.from < 0 ||
      font.min < 1 ||
      font.max < font.min
    )
      return "";
    const slope = (font.max - font.min) / (font.to - font.from);
    const round = (n: number) => Number(n.toFixed(5));

    return (
      "clamp(" +
      font.min +
      "px, " +
      round(font.min - slope * font.from) +
      "px + " +
      round(slope * 100) +
      "vw, " +
      font.max +
      "px)"
    );
  });

  const styles = computed(() => (clamp.value ? { "font-size": clamp.value } : ({} as Record<string, string>)));
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label
        v-for="(name, key) in {
          min: 'Minimum font size',
          max: 'Maximum font size',
          from: 'Small viewport',
          to: 'Large viewport',
        }"
        :key="key"
        >{{ name }} (px)<input
          v-model.number="font[key]"
          type="number"
          min="1"
        />
      </label>
      <p
        v-if="!clamp"
        class="error"
      >
        Use positive sizes and increase the viewport and font size from small to large.
      </p>
      <p
        v-else
        class="note"
      >
        Resize the browser window to see the text scale.
      </p>
    </div>
    <StylePreview
      variant="clamp"
      :styles="styles"
      >The quick brown fox jumps over the lazy dog.</StylePreview
    >
  </div>
</template>
