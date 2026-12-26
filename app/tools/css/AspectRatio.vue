<script setup lang="ts">
  import { fitRatio } from "~~/lib/css/geometry";
  import { message } from "~~/lib/shared/files";

  const width = ref(1920),
    height = ref(1080),
    target = ref(1280),
    byWidth = ref(true);

  const fit = computed(() => {
    try {
      return { value: fitRatio(width.value, height.value, target.value, byWidth.value) };
    } catch (error) {
      return { error: message(error) };
    }
  });

  function preset(x: number, y: number) {
    width.value = x;
    height.value = y;
  }

  const css = computed(() => {
    const ratio = fit.value.value;
    return ratio ? "aspect-ratio: " + ratio.x + " / " + ratio.y + ";" : "";
  });
</script>

<template>
  <div class="split">
    <div class="stack">
      <div class="row">
        <button
          v-for="[x, y] in [
            [16, 9],
            [4, 3],
            [1, 1],
            [3, 2],
            [9, 16],
          ] as const"
          :key="x + '-' + y"
          class="btn"
          @click="preset(x, y)"
        >
          {{ x }}:{{ y }}
        </button>
      </div>
      <div class="fields">
        <label
          >Original width<input
            v-model.number="width"
            type="number"
            min="1"
          />
        </label>
        <label
          >Original height<input
            v-model.number="height"
            type="number"
            min="1"
          />
        </label>
        <label
          >Fit to<select v-model="byWidth">
            <option :value="true">Width</option>
            <option :value="false">Height</option>
          </select>
        </label>
        <label
          >Target (px)<input
            v-model.number="target"
            type="number"
            min="1"
          />
        </label>
      </div>
      <OutputBox
        v-if="fit.value"
        title="Scaled size"
        :text="fit.value.width + ' × ' + fit.value.height"
        inline
      />
    </div>
    <p
      v-if="fit.error"
      class="error"
      role="alert"
    >
      {{ fit.error }}
    </p>
    <div
      v-else
      class="stack"
    >
      <div
        v-if="fit.value"
        class="stage drawing"
      >
        <div
          class="frame"
          :style="{ aspectRatio: width + '/' + height, width: 'min(90%, ' + (210 * width) / height + 'px)' }"
        />
        <strong class="ratio">{{ fit.value.x }} : {{ fit.value.y }}</strong>
      </div>
      <OutputBox
        title="Generated CSS"
        small
        :text="css"
        file="ratio.css"
      />
    </div>
  </div>
</template>

<style scoped>
  .drawing {
    background-image: radial-gradient(var(--line) 1px, transparent 1px);
    background-size: 14px 14px;
  }
  .frame {
    border: 1px solid var(--accent);
    background: color-mix(in srgb, var(--accent) 12%, transparent);
    min-height: 1px;
    min-width: 1px;
  }
  .drawing .ratio {
    position: absolute;
    border-radius: 7px;
    background: var(--bg);
    padding: 5px 10px;
    font: 600 20px var(--mono);
  }
</style>
