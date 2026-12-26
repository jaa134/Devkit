<script setup lang="ts">
  import { ArrowLeftRight } from "@lucide/vue";
  import { formatHex, interpolate } from "culori";
  import { swatchValues } from "~~/lib/shared/transfer";

  const first = ref("#8C76FF"),
    last = ref("#54E6C0");

  const space = ref<"oklab" | "rgb" | "lrgb">("oklab");

  const ratio = ref(40),
    steps = ref(7);

  const blend = computed(() => interpolate([first.value, last.value], space.value));
  const result = computed(() => formatHex(blend.value(ratio.value / 100)).toUpperCase());

  const ramp = computed(() =>
    Array.from({ length: steps.value }, (_, i) => formatHex(blend.value(i / (steps.value - 1))).toUpperCase()),
  );

  function swap() {
    [first.value, last.value] = [last.value, first.value];
  }

  useIncoming(async ([file]) => {
    const values = swatchValues(await file!.text());
    if (values.length < 2) return;
    first.value = values[0]!;
    last.value = values[1]!;
  });
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <ColorField
        v-model="first"
        label="Start color"
      />
      <ColorField
        v-model="last"
        label="End color"
      />
      <label
        >Color space<select v-model="space">
          <option value="oklab">OKLab</option>
          <option value="rgb">sRGB</option>
          <option value="lrgb">Linear RGB</option>
        </select>
      </label>
      <label
        >Steps · {{ steps
        }}<input
          v-model.number="steps"
          type="range"
          min="3"
          max="12"
        />
      </label>
      <button
        class="btn"
        @click="swap"
      >
        <ArrowLeftRight :size="15" />Swap colors
      </button>
    </div>
    <div class="stack">
      <div
        class="mix"
        :style="{ background: result }"
      ></div>
      <label
        >Mix · {{ Math.round(100 - ratio) }}% start / {{ Math.round(ratio) }}% end<input
          v-model.number="ratio"
          step="any"
          type="range"
          min="0"
          max="100"
        />
      </label>
      <OutputBox
        title="Mixed color"
        inline
        :text="result"
      />
      <div class="ramp">
        <button
          v-for="(color, i) in ramp"
          :key="i"
          :style="{ background: color }"
          :aria-label="'Use ' + color"
          :title="color"
          @click="ratio = (100 * i) / (steps - 1)"
        />
      </div>
      <PaletteExport :colors="ramp" />
    </div>
  </div>
</template>

<style scoped>
  .mix,
  .ramp {
    border-radius: 9px;
    overflow: hidden;
  }
  .mix {
    height: clamp(90px, 18cqw, 180px);
  }
  .ramp {
    display: flex;
  }
  .ramp button {
    flex: 1;
    min-height: 48px;
  }
  .ramp button:focus-visible {
    outline-offset: -4px;
  }
</style>
