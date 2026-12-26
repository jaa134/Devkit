<script setup lang="ts">
  import { tileStyle } from "~~/lib/css/geometry";

  const kind = ref("Grid"),
    size = ref(28),
    weight = ref(2);

  const ink = ref("#3B365D"),
    paper = ref("#151429");

  const style = computed(() =>
    tileStyle(kind.value, size.value, Math.min(weight.value, size.value / 2), ink.value, paper.value),
  );

  watch(size, (n) => {
    weight.value = Math.min(n / 2, weight.value);
  });

  const css = computed(() =>
    Object.entries(style.value)
      .map(([k, v]) => k + ": " + v + ";")
      .join("\n"),
  );
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label
        >Pattern<select v-model="kind">
          <option
            v-for="item in ['Grid', 'Dots', 'Checks', 'Stripes']"
            :key="item"
          >
            {{ item }}
          </option>
        </select>
      </label>
      <ColorField
        v-model="ink"
        label="Foreground"
      />
      <ColorField
        v-model="paper"
        label="Background"
      />
      <label
        >Repeat · {{ size }}px<input
          v-model.number="size"
          type="range"
          min="6"
          max="100"
          step="2"
        />
      </label>
      <label v-if="kind !== 'Checks'"
        >{{ kind === "Dots" ? "Radius" : "Thickness" }} · {{ weight }}px<input
          v-model.number="weight"
          type="range"
          min="1"
          :max="size / 2"
        />
      </label>
    </div>
    <div class="stack">
      <div
        class="stage"
        :style="style"
      />
      <OutputBox
        title="Generated CSS"
        small
        :text="css"
        file="pattern.css"
      />
    </div>
  </div>
</template>
