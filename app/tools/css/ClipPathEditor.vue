<script setup lang="ts">
  const points = ref([
    [0.18, 0.04],
    [0.82, 0.04],
    [1, 0.5],
    [0.82, 0.96],
    [0.18, 0.96],
    [0, 0.5],
  ]);

  const polygon = computed(
    () =>
      "polygon(" +
      points.value.map((p) => Math.round(p[0]! * 100) + "% " + Math.round(p[1]! * 100) + "%").join(", ") +
      ")",
  );

  function move(index: number, x: number, y: number) {
    points.value[index] = [x, y];
  }

  const css = computed(() => {
    return "clip-path: " + polygon.value + ";";
  });
</script>

<template>
  <div class="split">
    <div class="stack">
      <PointEditor
        :handles="points"
        @move="move"
      >
        <polygon
          :points="points.map((p) => p.map((v) => v * 100).join(',')).join(' ')"
          fill="#8474dd66"
          stroke="var(--accent)"
          stroke-width="1"
        />
      </PointEditor>
      <p class="note">Drag a handle to change the polygon.</p>
      <div class="row">
        <button
          class="btn"
          :disabled="points.length >= 16"
          @click="points.push([0.05, 0.25])"
        >
          Add point
        </button>
        <button
          class="btn"
          :disabled="points.length <= 3"
          @click="points.pop()"
        >
          Remove last
        </button>
      </div>
    </div>
    <div class="stack">
      <div class="stage demo-stage clip">
        <div
          class="mask"
          :style="{ clipPath: polygon }"
        />
      </div>
      <OutputBox
        :text="css"
        title="CSS"
        file="styles.css"
        small
      />
    </div>
  </div>
</template>

<style scoped>
  .demo-stage {
    min-height: 225px;
  }
  .mask {
    width: min(205px, 100%);
    aspect-ratio: 1;
    background: linear-gradient(140deg, #9683ff, #4cc8c9);
  }
</style>
