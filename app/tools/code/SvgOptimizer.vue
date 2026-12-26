<script setup lang="ts">
  import { vector } from "~~/lib/code/markup";
  import { readableSize } from "~~/lib/shared/files";
  import { usePreview } from "./usePreview";

  const input = useTextInput(vector);
  const precision = ref(3);

  const { error, result, busy } = usePreview(
    input,
    async () => {
      const { optimize } = await import("svgo/browser");
      const text = optimize(input.value, { multipass: true, floatPrecision: precision.value }).data;
      if (!text.includes("<svg")) throw Error("Enter a complete SVG.");
      return text;
    },
    { dependencies: [precision], delay: 140 },
  );

  const summary = computed(() => {
    const a = new Blob([input.value]).size,
      b = new Blob([result.value]).size;

    return (
      readableSize(a) +
      " → " +
      readableSize(b) +
      " · " +
      Math.round(Math.abs(1 - b / a) * 100) +
      "% " +
      (b <= a ? "smaller" : "larger")
    );
  });
</script>

<template>
  <div class="stack">
    <label
      >Decimal precision · {{ precision
      }}<input
        v-model.number="precision"
        type="range"
        min="0"
        max="6"
      />
    </label>
    <div class="twin">
      <EditorBox
        v-model="input"
        accept=".svg"
      />
      <OutputBox
        :text="result"
        file="optimized.svg"
        :title="busy ? 'Processing…' : 'Output'"
      />
    </div>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <template v-if="result">
      <strong>{{ summary }}</strong>
      <div class="twin comparison">
        <div
          v-for="(image, i) in [input, result]"
          :key="i"
          class="stage checkers"
        >
          <img
            :src="'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(image)"
            :alt="i ? 'Optimized' : 'Original'"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
  .stage {
    min-height: 136px;
  }
  .stage img {
    height: 120px;
  }
  .bench .twin.comparison {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @container bench (max-width:680px) {
    .comparison .stage {
      min-height: 110px;
      padding: 8px;
    }
    .comparison .stage img {
      height: 90px;
    }
  }
</style>
