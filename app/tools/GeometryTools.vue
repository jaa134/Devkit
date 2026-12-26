<script setup lang="ts">
  import { fitRatio, tileStyle } from "~~/lib/geometry";
  import { message } from "~~/lib/browser";

  const { id } = defineProps<{ id: string }>();

  const kind = ref("Grid"),
    size = ref(28),
    weight = ref(2);

  const ink = ref("#3B365D"),
    paper = ref("#151429");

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

  const style = computed(() =>
    id === "transform"
      ? transform.value
      : id === "pattern"
        ? tileStyle(kind.value, size.value, Math.min(weight.value, size.value / 2), ink.value, paper.value)
        : { "aspect-ratio": fit.value.value?.x + " / " + fit.value.value?.y },
  );

  const css = computed(() =>
    Object.entries(style.value)
      .map(([k, v]) => k + ": " + v + ";")
      .join("\n"),
  );

  watch(size, (n) => {
    weight.value = Math.min(n / 2, weight.value);
  });
</script>

<template>
  <div class="split">
    <div
      v-if="id === 'ratio'"
      class="stack"
    >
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
        /></label>
        <label
          >Original height<input
            v-model.number="height"
            type="number"
            min="1"
        /></label>
        <label
          >Fit to<select v-model="byWidth">
            <option :value="true">Width</option>
            <option :value="false">Height</option>
          </select></label
        >
        <label
          >Target (px)<input
            v-model.number="target"
            type="number"
            min="1"
        /></label>
      </div>
      <OutputBox
        v-if="fit.value"
        title="Scaled size"
        :text="fit.value.width + ' × ' + fit.value.height"
        inline
      />
    </div>
    <div
      v-else-if="id === 'transform'"
      class="stack control-grid"
    >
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
        </select></label
      >
      <label
        v-for="(c, i) in controls"
        :key="c.name"
        >{{ c.name }} · {{ values[i] }}{{ c.unit
        }}<input
          v-model.number="values[i]"
          type="range"
          :min="c.min"
          :max="c.max"
      /></label>
      <button
        class="btn"
        @click="reset"
      >
        Reset transform
      </button>
    </div>
    <div
      v-else
      class="stack control-grid"
    >
      <label
        >Pattern<select v-model="kind">
          <option
            v-for="item in ['Grid', 'Dots', 'Checks', 'Stripes']"
            :key="item"
          >
            {{ item }}
          </option>
        </select></label
      >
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
      /></label>
      <label v-if="kind !== 'Checks'"
        >{{ kind === "Dots" ? "Radius" : "Thickness" }} · {{ weight }}px<input
          v-model.number="weight"
          type="range"
          min="1"
          :max="size / 2"
      /></label>
    </div>
    <p
      v-if="id === 'ratio' && fit.error"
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
        v-if="id === 'pattern'"
        class="stage"
        :style="style"
      />
      <div
        v-else-if="id === 'transform'"
        class="stage drawing"
      >
        <div class="reference">
          <div
            :style="transform"
            class="block"
          >
            Aa
          </div>
        </div>
      </div>
      <div
        v-else-if="fit.value"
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
        :file="id + '.css'"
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
  .block,
  .frame {
    background: var(--tint);
    border: 1px solid var(--accent);
    color: var(--accent);
    display: grid;
    place-items: center;
    font: 600 34px var(--display);
  }
  .frame {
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
