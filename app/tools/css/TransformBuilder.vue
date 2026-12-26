<script setup lang="ts">
  const origin = ref("center");

  const controls = [
    { name: "Move X", unit: "px", max: 100, min: -100, initial: 0 },
    { name: "Move Y", unit: "px", max: 100, min: -100, initial: 0 },
    { name: "Rotate", unit: "°", max: 180, min: -180, initial: -12 },
    { name: "Scale", unit: "%", max: 200, min: 10, initial: 100 },
    { name: "Skew X", unit: "°", max: 65, min: -65, initial: 0 },
    { name: "Skew Y", unit: "°", max: 65, min: -65, initial: 0 },
  ];

  const values = ref(controls.map((c) => c.initial));

  function reset() {
    origin.value = "center";
    values.value = [0, 0, 0, 100, 0, 0];
  }

  const transform = computed(() => {
    const [x, y, rotate, scale, sx, sy] = values.value;

    return {
      "transform-origin": origin.value,
      transform:
        "translate(" +
        x +
        "px, " +
        y +
        "px) rotate(" +
        rotate +
        "deg) scale(" +
        scale! / 100 +
        ") skew(" +
        sx +
        "deg, " +
        sy +
        "deg)",
    };
  });

  const css = computed(() =>
    Object.entries(transform.value)
      .map(([k, v]) => k + ": " + v + ";")
      .join("\n"),
  );
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label
        >Origin<select v-model="origin">
          <option
            v-for="o in [
              'center',
              'top left',
              'top right',
              'bottom left',
              'bottom right',
              'left',
              'right',
              'top',
              'bottom',
            ]"
            :key="o"
          >
            {{ o }}
          </option>
        </select>
      </label>
      <label
        v-for="(c, i) in controls"
        :key="c.name"
        >{{ c.name }} · {{ values[i] }}{{ c.unit
        }}<input
          v-model.number="values[i]"
          type="range"
          :min="c.min"
          :max="c.max"
        />
      </label>
      <button
        class="btn"
        @click="reset"
      >
        Reset transform
      </button>
    </div>
    <div class="stack">
      <div class="stage drawing">
        <div class="reference">
          <div
            :style="transform"
            class="block"
          >
            Aa
          </div>
        </div>
      </div>
      <OutputBox
        title="Generated CSS"
        small
        :text="css"
        file="transform.css"
      />
    </div>
  </div>
</template>

<style scoped>
  .drawing {
    background-image: radial-gradient(var(--line) 1px, transparent 1px);
    background-size: 14px 14px;
  }
  .reference,
  .block {
    width: 112px;
    height: 90px;
    border-radius: 10px;
  }
  .reference {
    border: 1px dashed var(--ink);
  }
  .block {
    background: var(--tint);
    border: 1px solid var(--accent);
    color: var(--accent);
    display: grid;
    place-items: center;
    font: 600 34px var(--display);
  }
</style>
