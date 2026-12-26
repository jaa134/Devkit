<script setup lang="ts">
  import { Trash2, Plus, Play } from "@lucide/vue";
  import { tokenOutput, typeScale, type Token } from "~~/lib/design";
  import { message } from "~~/lib/browser";

  const { id } = defineProps<{ id: string }>();
  const speed = ref(650);
  const run = ref(0);
  const control = ref([0.25, 0.1, 0.25, 1]);
  const ease = computed(() => "cubic-bezier(" + control.value.join(", ") + ")");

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

  const surface = ref<SVGSVGElement>();
  const handle = ref(-1);
  const color = ref(id === "glass" ? "#ffffff" : "#7052d7");
  const ink = ref("#ffffff");
  const label = ref("Continue");
  const radius = ref(10);
  const blur = ref(14);
  const opacity = ref(18);
  const border = ref(1);
  const padding = ref(20);
  const height = ref(10);
  const base = ref(16);
  const ratio = ref(1.2);
  const sizes = computed(() => typeScale(base.value, ratio.value));
  const from = ref(40);
  const scale = ref(90);
  const rotate = ref(0);
  const fade = ref(true);
  const repeat = ref(false);
  const mode = ref("CSS");

  const tokens = ref<Token[]>([
    { key: "color-brand", value: "#9382ff" },
    { key: "color-surface", value: "#16171b" },
    { key: "spacing-card", value: "1rem" },
    { key: "radius-card", value: "0.625rem" },
  ]);

  const issue = ref("");

  const button = computed(() => ({
    background: color.value,
    color: ink.value,
    padding: height.value + "px " + padding.value + "px",
    "border-radius": radius.value + "px",
    border: "none",
    "font-weight": "600",
    cursor: "pointer",
  }));

  const glass = computed(() => ({
    background:
      color.value +
      Math.round(opacity.value * 2.55)
        .toString(16)
        .padStart(2, "0"),
    "backdrop-filter": "blur(" + blur.value + "px)",
    border: border.value + "px solid #ffffff4d",
    "border-radius": radius.value + "px",
  }));

  const timing = computed(() => speed.value + "ms ease-in-out " + (repeat.value ? "infinite alternate" : "both"));

  const start = computed(
    () => "translateY(" + from.value + "px) scale(" + scale.value / 100 + ") rotate(" + rotate.value + "deg)",
  );

  const css = computed(() => {
    switch (id) {
      case "bezier":
        return "transition: transform " + speed.value + "ms " + ease.value + ";";
      case "clip":
        return "clip-path: " + polygon.value + ";";
      case "scale":
        return ":root {\n" + sizes.value.map((s) => "  --text-" + s.label + ": " + s.rem + "rem;").join("\n") + "\n}";
      case "animation":
        return (
          "@keyframes enter {\n  from { opacity: " +
          (fade.value ? 0 : 1) +
          "; transform: " +
          start.value +
          "; }\n  to { opacity: 1; transform: none; }\n}\n\n.element {\n  animation: enter " +
          timing.value +
          ";\n}"
        );

      case "tokens":
        try {
          return tokenOutput(tokens.value, mode.value);
        } catch {
          return "";
        }

      default:
        return (
          (id === "glass" ? ".glass" : ".button") +
          " {\n" +
          Object.entries(id === "glass" ? glass.value : button.value)
            .map(([key, value]) => "  " + key + ": " + value + ";")
            .join("\n") +
          "\n}"
        );
    }
  });

  const warning = computed(() => {
    try {
      tokenOutput(tokens.value, mode.value);
      return "";
    } catch (e) {
      return message(e);
    }
  });

  function drag(e: PointerEvent) {
    if (handle.value < 0 || !surface.value) return;
    const rect = surface.value.getBoundingClientRect();
    const unit = (n: number) => Math.round(Math.min(1, Math.max(0, n)) * 100) / 100;
    const x = unit((((e.clientX - rect.left) / rect.width) * 120 - 10) / 100);
    const y = unit((((e.clientY - rect.top) / rect.height) * 120 - 10) / 100);
    if (id === "bezier") {
      control.value[handle.value * 2] = x;
      control.value[handle.value * 2 + 1] = Number((1 - y).toFixed(2));
    } else points.value[handle.value] = [x, y];
  }

  function grab(index: number, e: PointerEvent) {
    handle.value = index;
    surface.value?.setPointerCapture(e.pointerId);
  }

  const handles = computed(() =>
    id === "clip"
      ? points.value
      : [
          [control.value[0]!, 1 - control.value[1]!],
          [control.value[2]!, 1 - control.value[3]!],
        ],
  );

  async function load(file: File) {
    try {
      const obj = JSON.parse(await file.text());
      if (
        !obj ||
        typeof obj !== "object" ||
        Array.isArray(obj) ||
        !Object.keys(obj).length ||
        Object.values(obj).some((v) => typeof v === "object")
      )
        throw Error("Choose a flat JSON object of token names and values.");
      tokens.value = Object.entries(obj).map(([key, value]) => ({ key, value: String(value) }));
      issue.value = "";
    } catch (e) {
      issue.value = message(e);
    }
  }
</script>

<template>
  <div
    class="split"
    :class="{ even: id === 'tokens' }"
  >
    <div
      class="stack"
      :class="{ 'control-grid': ['button', 'glass', 'animation', 'scale'].includes(id) }"
    >
      <template v-if="id === 'tokens'">
        <div class="row apart">
          <strong>Tokens</strong
          ><FileDrop
            title="Import JSON"
            compact
            accept=".json"
            @file="load"
          />
        </div>
        <div
          v-for="(token, i) in tokens"
          :key="i"
          class="token"
        >
          <input
            v-model="token.key"
            :aria-label="'Name ' + (i + 1)"
          />
          <input
            v-model="token.value"
            :aria-label="'Value ' + (i + 1)"
          />
          <button
            class="icon-button"
            :disabled="tokens.length === 1"
            :aria-label="'Remove token ' + (i + 1)"
            @click="tokens.splice(i, 1)"
          >
            <Trash2 :size="15" />
          </button>
        </div>
        <button
          class="btn"
          @click="tokens.push({ key: 'token-' + (tokens.length + 1), value: '1rem' })"
        >
          <Plus :size="14" />Add token
        </button>
        <p
          v-if="warning || issue"
          class="error"
        >
          {{ warning || issue }}
        </p>
      </template>
      <template v-if="id === 'bezier' || id === 'clip'">
        <svg
          ref="surface"
          class="plot"
          viewBox="-10 -10 120 120"
          @pointermove="drag"
          @lostpointercapture="handle = -1"
        >
          <rect
            width="100"
            height="100"
            fill="var(--bg)"
            stroke="var(--line)"
            stroke-width=".5"
          />
          <path
            v-if="id === 'bezier'"
            d="M0 100L100 0M50 0V100M0 50H100"
            stroke="#444"
            stroke-width=".5"
            stroke-dasharray="2"
          />
          <template v-if="id === 'bezier'">
            <path
              :d="'M0 100 C' + handles.map((p) => p.map((v) => v * 100).join(' ')).join(' ') + ' 100 0'"
              stroke="var(--accent)"
              fill="none"
              stroke-width="1.4"
            />
            <line
              v-for="(pt, i) in handles"
              :key="i"
              :x1="i * 100"
              :y1="100 - i * 100"
              :x2="pt[0]! * 100"
              :y2="pt[1]! * 100"
              stroke="var(--good)"
              stroke-width=".7"
            />
          </template>
          <polygon
            v-else
            :points="points.map((p) => p.map((v) => v * 100).join(',')).join(' ')"
            fill="#8474dd66"
            stroke="var(--accent)"
            stroke-width="1"
          />
          <circle
            v-for="(pt, i) in handles"
            :key="i"
            :cx="pt[0]! * 100"
            :cy="pt[1]! * 100"
            r="3.2"
            fill="var(--good)"
            stroke="#262632"
            stroke-width=".8"
            @pointerdown.prevent="grab(i, $event)"
          />
        </svg>
        <p class="note">Drag a handle to change the {{ id === "clip" ? "polygon" : "curve" }}.</p>
        <div
          v-if="id === 'bezier'"
          class="coords"
        >
          <label
            v-for="(key, i) in ['X1', 'Y1', 'X2', 'Y2']"
            :key="key"
            >{{ key
            }}<input
              v-model.number="control[i]"
              type="number"
              min="0"
              max="1"
              step=".01"
              @change="control[i] = Math.max(0, Math.min(1, control[i]!))"
          /></label>
        </div>
        <div
          v-else
          class="row"
        >
          <button
            class="btn"
            :disabled="points.length >= 16"
            @click="points.push([0.05, 0.25])"
          >
            Add point</button
          ><button
            class="btn"
            :disabled="points.length <= 3"
            @click="points.pop()"
          >
            Remove last
          </button>
        </div>
      </template>
      <template v-if="id === 'animation'">
        <label
          >Translate Y · {{ from }}px<input
            v-model.number="from"
            type="range"
            min="-100"
            max="100"
        /></label>
        <label
          >Scale · {{ scale }}%<input
            v-model.number="scale"
            type="range"
            min="0"
            max="200"
        /></label>
        <label
          >Rotation · {{ rotate }}°<input
            v-model.number="rotate"
            type="range"
            min="-360"
            max="360"
        /></label>
        <div class="row">
          <label class="inline"
            ><input
              v-model="fade"
              type="checkbox"
            />Fade in</label
          ><label class="inline"
            ><input
              v-model="repeat"
              type="checkbox"
            />Repeat</label
          >
        </div>
      </template>
      <template v-if="id === 'animation' || id === 'bezier'">
        <label
          >Duration · {{ speed }}ms<input
            v-model.number="speed"
            type="range"
            min="100"
            max="3000"
            step="50"
        /></label>
        <button
          class="btn primary"
          @click="run++"
        >
          <Play :size="14" />Replay
        </button>
      </template>
      <template v-if="id === 'glass' || id === 'button'">
        <label v-if="id === 'button'">Label<input v-model="label" /></label>
        <ColorField
          v-model="color"
          label="Background"
        />
        <ColorField
          v-if="id === 'button'"
          v-model="ink"
          label="Text"
        />
        <label
          >Radius · {{ radius }}px<input
            v-model.number="radius"
            type="range"
            min="0"
            max="64"
        /></label>
        <template v-if="id === 'glass'">
          <label
            >Opacity · {{ opacity }}%<input
              v-model.number="opacity"
              type="range"
              min="0"
              max="100"
          /></label>
          <label
            >Blur · {{ blur }}px<input
              v-model.number="blur"
              type="range"
              min="0"
              max="50"
          /></label>
          <label
            >Border · {{ border }}px<input
              v-model.number="border"
              type="range"
              min="0"
              max="8"
          /></label>
        </template>
        <template v-else>
          <label
            >Horizontal padding · {{ padding }}px<input
              v-model.number="padding"
              type="range"
              min="0"
              max="64"
          /></label>
          <label
            >Vertical padding · {{ height }}px<input
              v-model.number="height"
              type="range"
              min="0"
              max="40"
          /></label>
        </template>
      </template>
      <template v-if="id === 'scale'">
        <label
          >Base size · {{ base }}px<input
            v-model.number="base"
            type="range"
            min="10"
            max="32"
        /></label>
        <label
          >Ratio · {{ ratio
          }}<input
            v-model.number="ratio"
            type="range"
            min="1.05"
            max="1.5"
            step=".005"
        /></label>
        <OutputBox
          title="CSS"
          :text="css"
          small
          file="type.css"
        />
      </template>
    </div>
    <div class="stack">
      <label v-if="id === 'tokens'"
        >Export<select v-model="mode">
          <option>CSS</option>
          <option>JSON</option>
          <option>Tailwind v4</option>
        </select></label
      >
      <div
        v-else-if="id === 'scale'"
        tabindex="0"
        class="scroll"
      >
        <div
          v-for="size in sizes"
          :key="size.label"
          class="type-row"
        >
          <code>{{ size.label }} · {{ size.px }}px</code
          ><span :style="{ fontSize: size.px + 'px' }">Design systems</span>
        </div>
      </div>
      <div
        v-else
        class="stage demo-stage"
        :class="id"
      >
        <div
          v-if="id === 'bezier'"
          class="track"
        >
          <div
            :key="run + ease + speed"
            class="box runner"
            :style="{ animationDuration: speed + 'ms', animationTimingFunction: ease }"
          />
        </div>
        <div
          v-else-if="id === 'animation'"
          :key="run + css"
          class="box motion"
          :style="{
            '--duration': speed + 'ms',
            '--repeat': repeat ? 'infinite' : '1',
            '--direction': repeat ? 'alternate' : 'normal',
            '--start': start,
            '--fade': fade ? 0 : 1,
          }"
        />
        <div
          v-else-if="id === 'clip'"
          class="mask"
          :style="{ clipPath: polygon }"
        />
        <div
          v-else-if="id === 'glass'"
          class="pane"
          :style="glass"
        >
          Backdrop preview
        </div>
        <button
          v-else
          type="button"
          :style="button"
        >
          {{ label }}
        </button>
      </div>
      <OutputBox
        v-if="id !== 'scale'"
        :text="css"
        :title="mode"
        :file="mode === 'JSON' ? 'tokens.json' : 'styles.css'"
        small
      />
      <OutputBox
        v-if="id === 'button'"
        title="HTML"
        small
        :text="
          '<button class=&quot;button&quot;>' +
          label.replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;') +
          '&lt;/button>'
        "
      />
    </div>
  </div>
</template>

<style scoped>
  .even {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .token,
  .coords,
  .type-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr) auto;
    align-items: center;
    gap: 6px;
  }
  .coords {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .plot {
    max-width: 255px;
    width: 100%;
    touch-action: none;
    justify-self: center;
  }
  .plot circle {
    cursor: grab;
  }
  .demo-stage {
    min-height: 225px;
  }
  .demo-stage.bezier {
    min-height: 140px;
  }
  .track {
    width: 95%;
    height: 40px;
    position: relative;
    border-bottom: 1px solid var(--line);
  }
  .box {
    background: var(--accent);
    width: 60px;
    height: 60px;
    border-radius: 12px;
  }
  .runner {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    position: absolute;
    animation: travel 1s ease both;
  }
  @keyframes travel {
    from {
      left: 0;
    }
    to {
      left: calc(100% - 32px);
    }
  }
  .motion {
    animation: enter var(--duration) ease-in-out var(--repeat) var(--direction) both;
  }
  @keyframes enter {
    from {
      transform: var(--start);
      opacity: var(--fade);
    }
    to {
      transform: none;
      opacity: 1;
    }
  }
  .mask {
    width: min(205px, 100%);
    aspect-ratio: 1;
    background: linear-gradient(140deg, #9683ff, #4cc8c9);
  }
  .glass {
    background:
      radial-gradient(circle at 65% 15%, #7161d7 0 18%, transparent 18%), linear-gradient(120deg, #203e6f, #108881);
  }
  .pane {
    width: 70%;
    padding: 40px 14px;
    text-align: center;
  }
  .type-row {
    grid-template-columns: 116px auto;
    white-space: nowrap;
    border-bottom: 1px solid var(--line);
    padding: 7px;
  }
  .type-row code {
    font-size: 12px;
    color: var(--quiet);
  }
  @container bench (max-width:680px) {
    .type-row {
      grid-template-columns: minmax(0, 1fr);
      gap: 2px;
      white-space: normal;
      overflow-wrap: anywhere;
    }
    .even {
      grid-template-columns: 1fr;
    }
  }
</style>
