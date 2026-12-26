<script setup lang="ts">
  import { swatchValues } from "~~/lib/transfer";
  import { Plus, Trash2 } from "@lucide/vue";
  import { formatHex8, rgb } from "culori";

  const { id } = defineProps<{ id: string }>();
  const colors = ref(["#745aff", "#fc709d"]);
  if (id === "gradient")
    useIncoming(async ([file]) => {
      const values = swatchValues(await file!.text());
      if (values.length >= 2) colors.value = values.slice(0, 12);
    });
  const angle = ref(120);
  const radial = ref(false);
  const layers = ref([{ x: 0, y: 16, blur: 32, spread: 0, color: "#050119", opacity: 45, inset: false }]);
  const corners = ref([18, 46, 16, 60]);
  const font = reactive({ min: 16, max: 40, from: 360, to: 1280 });
  const grid = reactive({ columns: 3, rows: 2, gap: 12 });
  const flex = reactive({ direction: "row", justify: "space-between", align: "center", gap: 10 });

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

  const styles = computed<Record<string, string>>(() => {
    const data: Record<string, string> = {};

    switch (id) {
      case "gradient":
        data.background =
          (radial.value ? "radial-gradient(circle, " : "linear-gradient(" + angle.value + "deg, ") +
          colors.value.join(", ") +
          ")";

        break;
      case "shadow":
        data["box-shadow"] = layers.value
          .map(
            (l) =>
              (l.inset ? "inset " : "") +
              [l.x, l.y, l.blur, l.spread].map((v) => v + "px").join(" ") +
              " " +
              formatHex8({ ...rgb(l.color)!, alpha: l.opacity / 100 }),
          )
          .join(", ");

        break;
      case "radius":
        data["border-radius"] = corners.value.map((v) => v + "px").join(" ");
        break;
      case "clamp":
        if (clamp.value) data["font-size"] = clamp.value;
        break;
      case "grid":
        data.display = "grid";
        data["grid-template-columns"] = "repeat(" + grid.columns + ", 1fr)";
        data["grid-template-rows"] = "repeat(" + grid.rows + ", 1fr)";
        data.gap = grid.gap + "px";
        break;
      case "flex":
        data.display = "flex";
        data["flex-direction"] = flex.direction;
        data["justify-content"] = flex.justify;
        data["align-items"] = flex.align;
        data.gap = flex.gap + "px";
    }

    return data;
  });

  const css = computed(() =>
    Object.entries(styles.value)
      .map(([key, value]) => key + ": " + value + ";")
      .join("\n"),
  );
</script>

<template>
  <div class="split">
    <div
      class="stack"
      :class="{ 'control-grid': id !== 'shadow' }"
    >
      <template v-if="id === 'gradient'">
        <label
          >Type<select v-model="radial">
            <option :value="false">Linear</option>
            <option :value="true">Radial</option>
          </select></label
        >
        <label v-if="!radial"
          >Angle · {{ angle }}°<input
            v-model.number="angle"
            type="range"
            min="0"
            max="360"
        /></label>
        <div
          v-for="(_, i) in colors"
          :key="i"
          class="row"
        >
          <ColorField
            v-model="colors[i]!"
            :label="'Stop ' + (i + 1)"
          />
          <button
            v-if="colors.length > 2"
            class="icon-button"
            :aria-label="'Remove color ' + (i + 1)"
            @click="colors.splice(i, 1)"
          >
            <Trash2 :size="16" />
          </button>
        </div>
        <button
          v-if="colors.length < 12"
          class="btn"
          @click="colors.push('#ffcc66')"
        >
          <Plus :size="15" />Add color
        </button>
      </template>
      <template v-else-if="id === 'shadow'">
        <div
          v-for="(l, i) in layers"
          :key="i"
          class="stack control-grid"
        >
          <div class="row apart">
            <strong>Layer {{ i + 1 }}</strong
            ><button
              v-if="layers.length > 1"
              class="icon-button"
              :aria-label="'Remove layer ' + (i + 1)"
              @click="layers.splice(i, 1)"
            >
              <Trash2 :size="16" />
            </button>
          </div>
          <ColorField
            v-model="l.color"
            label="Shadow color"
          />
          <label
            v-for="key in ['x', 'y', 'blur', 'spread', 'opacity'] as const"
            :key="key"
            >{{ key[0]!.toUpperCase() + key.slice(1) }} · {{ l[key] }}{{ key === "opacity" ? "%" : "px" }}
            <input
              v-model.number="l[key]"
              type="range"
              :min="key === 'blur' || key === 'opacity' ? 0 : -80"
              max="100"
            />
          </label>
          <label class="inline"
            ><input
              v-model="l.inset"
              type="checkbox"
            />Inset</label
          >
        </div>
        <button
          v-if="layers.length < 5"
          class="btn"
          @click="layers.push({ x: 0, y: 5, blur: 10, spread: 0, color: '#000000', opacity: 25, inset: false })"
        >
          <Plus :size="15" />Add shadow
        </button>
      </template>
      <template v-else-if="id === 'radius'">
        <label
          v-for="(key, i) in ['Top left', 'Top right', 'Bottom right', 'Bottom left']"
          :key="key"
          >{{ key }} · {{ corners[i] }}px<input
            v-model.number="corners[i]"
            type="range"
            min="0"
            max="140"
        /></label>
      </template>
      <template v-else-if="id === 'clamp'">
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
        /></label>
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
      </template>
      <template v-else-if="id === 'grid'">
        <label
          v-for="key in ['columns', 'rows', 'gap'] as const"
          :key="key"
          >{{ key[0]!.toUpperCase() + key.slice(1) }} · {{ grid[key] }}{{ key === "gap" ? "px" : ""
          }}<input
            v-model.number="grid[key]"
            type="range"
            :min="key === 'gap' ? 0 : 1"
            :max="key === 'gap' ? 48 : 8"
        /></label>
      </template>
      <template v-else>
        <label
          >Direction<select v-model="flex.direction">
            <option
              v-for="item in ['row', 'column', 'row-reverse', 'column-reverse']"
              :key="item"
            >
              {{ item }}
            </option>
          </select></label
        >
        <label
          >Justify content<select v-model="flex.justify">
            <option
              v-for="item in ['flex-start', 'center', 'flex-end', 'space-around', 'space-between', 'space-evenly']"
              :key="item"
            >
              {{ item }}
            </option>
          </select></label
        >
        <label
          >Align items<select v-model="flex.align">
            <option
              v-for="item in ['stretch', 'center', 'flex-start', 'flex-end', 'baseline']"
              :key="item"
            >
              {{ item }}
            </option>
          </select></label
        >
        <label
          >Gap · {{ flex.gap }}px<input
            v-model.number="flex.gap"
            type="range"
            min="0"
            max="40"
        /></label>
      </template>
    </div>
    <div class="stack">
      <div
        class="stage"
        :class="id"
      >
        <div
          class="example"
          :style="styles"
        >
          <template v-if="id === 'grid' || id === 'flex'"
            ><span
              v-for="i in id === 'grid' ? grid.columns * grid.rows : 3"
              :key="i"
              >{{ i }}</span
            ></template
          >
          <template v-else-if="id === 'clamp'">The quick brown fox jumps over the lazy dog.</template>
        </div>
      </div>
      <OutputBox
        title="Generated CSS"
        :text="css"
        small
        file="styles.css"
      />
    </div>
  </div>
</template>

<style scoped>
  .row .color-field {
    flex: 1;
    min-width: 125px;
  }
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
