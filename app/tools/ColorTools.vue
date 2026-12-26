<script setup lang="ts">
  import { Pipette, Shuffle, LockOpen, Lock, ArrowLeftRight, Undo2, Redo2 } from "@lucide/vue";
  import { swatchValues } from "~~/lib/transfer";
  import { canvasFor } from "~~/lib/images";
  import { contrast, scale, colorValues, generateColors, normalizeHex, contrastSuggestion } from "~~/lib/color";
  import { decodeImage, message } from "~~/lib/browser";

  const { id } = defineProps<{ id: string }>();
  const color = ref("#7654F5");
  const foreground = ref("#D3C2FF");
  const background = ref("#2D1E51");
  const input = ref("oklch(61% 0.21 288)");
  const values = computed(() => colorValues(id === "color" ? input.value : color.value));
  const check = computed(() => contrast(foreground.value, background.value));
  const palette = ref(["#384A8F", "#7862E7", "#CD87F6", "#FF90BB", "#FFC59D"]);
  const locked = ref<boolean[]>([]);
  const colors = computed(() => (id === "tints" ? scale(color.value) : palette.value));

  const goal = ref(4.5);
  const suggestion = computed(() => contrastSuggestion(foreground.value, background.value, goal.value));
  const priorText = ref("");

  function applySuggestion() {
    if (!suggestion.value) return;
    priorText.value = foreground.value;
    foreground.value = suggestion.value;
  }

  const spacing = ref(36);
  const count = computed(() => palette.value.length);
  const error = ref("");
  const photo = ref<HTMLCanvasElement>();
  const loaded = ref(false);

  const dropper = (window as Window & { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } })
    .EyeDropper;

  function snapshot() {
    return { palette: [...palette.value], locked: [...locked.value], spacing: spacing.value };
  }

  type Snapshot = ReturnType<typeof snapshot>;
  const past = ref<Snapshot[]>([]);
  const future = ref<Snapshot[]>([]);

  function remember() {
    past.value.push(snapshot());
    if (past.value.length > 30) past.value.shift();
    future.value = [];
  }

  function restore(from: Snapshot[], to: Snapshot[]) {
    const state = from.pop();
    if (!state) return;
    to.push(snapshot());
    palette.value = state.palette;
    locked.value = state.locked;
    spacing.value = state.spacing;
  }

  function shuffle(step = spacing.value) {
    remember();
    spacing.value = step;
    const next = generateColors(Math.random() * 360, step, count.value);
    palette.value = next.map((hex, i) => (locked.value[i] ? palette.value[i]! : hex));
  }

  function resizePalette(n: number) {
    remember();
    const next = generateColors(Math.random() * 360, spacing.value, n);

    while (count.value > n) {
      const i = palette.value.findLastIndex((_, index) => !locked.value[index]);
      if (i < 0) break;
      palette.value.splice(i, 1);
      locked.value.splice(i, 1);
    }

    palette.value.push(...next.slice(count.value));
  }

  function setHex(i: number, event: Event) {
    const field = event.target as HTMLInputElement;
    const value = normalizeHex(field.value);

    if (value && value !== palette.value[i]) {
      remember();
      palette.value[i] = value;
    }

    field.value = palette.value[i]!;
  }

  useIncoming(async ([file]) => {
    const value = await file!.text();
    if (id === "palette") {
      const values = swatchValues(value);
      if (values.length < 2) return;
      remember();
      palette.value = values.slice(0, 12);
      locked.value = [];
    } else if (id === "color") input.value = value;
    else color.value = normalizeHex(value) ?? color.value;
  });

  async function pick() {
    if (!dropper) return;

    try {
      color.value = (await new dropper().open()).sRGBHex;
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) error.value = message(e);
    }
  }

  async function open(file: File) {
    error.value = "";
    const canvas = photo.value;
    if (!canvas) return;

    try {
      const img = await decodeImage(file);

      try {
        const { naturalWidth: w, naturalHeight: h } = img;
        const ctx = canvasFor(w, h);
        canvas.width = w;
        canvas.height = h;
        ctx.drawImage(img, 0, 0);
        canvas.getContext("2d")?.drawImage(ctx.canvas, 0, 0);
        loaded.value = true;
      } finally {
        URL.revokeObjectURL(img.src);
      }
    } catch (e) {
      error.value = message(e);
    }
  }

  function sample(e: MouseEvent) {
    const canvas = photo.value;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const box = canvas.getBoundingClientRect();

    const rgba = ctx.getImageData(
      ((e.clientX - box.left) * canvas.width) / box.width,
      ((e.clientY - box.top) * canvas.height) / box.height,
      1,
      1,
    ).data;

    color.value = "#" + Array.from(rgba.subarray(0, 3), (c) => c.toString(16).padStart(2, "0")).join("");
  }
</script>

<template>
  <div
    v-if="id === 'contrast'"
    class="split"
  >
    <div class="stack">
      <ColorField
        v-model="foreground"
        label="Text"
      />
      <ColorField
        v-model="background"
        label="Background"
      />
      <button
        class="btn"
        @click="[foreground, background] = [background, foreground]"
      >
        <ArrowLeftRight :size="16" />Swap colors
      </button>
      <div class="metric">
        <b>{{ check.ratio.toFixed(2) }}:1</b>WCAG 2.2 contrast ratio
      </div>
      <div
        v-for="[label, pass] in [
          ['Normal text · AA', check.aa],
          ['Normal text · AAA', check.aaa],
          ['Large text · AA', check.large],
          ['Large text · AAA', check.aa],
          ['UI components · AA', check.large],
        ]"
        :key="String(label)"
        class="row apart"
      >
        <strong>{{ label }}</strong><strong :class="pass ? 'pass' : 'error'">{{ pass ? "Pass" : "Fail" }}</strong>
      </div>
      <label
        >Text contrast target<select v-model.number="goal">
          <option value="4.5">AA · 4.5 to 1</option>
          <option value="7">AAA · 7 to 1</option>
          <option value="3">Large AA · 3 to 1</option>
        </select></label
      >
      <template v-if="check.ratio < goal">
        <button
          v-if="suggestion"
          class="btn"
          @click="applySuggestion"
        >
          <span
            class="chip"
            :style="{ background: suggestion }"
          />Use {{ suggestion }} · {{ contrast(suggestion, background).ratio.toFixed(2) }}:1
        </button>
        <p
          v-else
          class="note"
        >
          Change the background to reach this target. No text color alone can meet it.
        </p>
      </template>
      <button
        v-if="priorText"
        class="btn"
        @click="
          foreground = priorText;
          priorText = '';
        "
      >
        <Undo2 :size="15" />Restore text color
      </button>
    </div>
    <div
      class="stage contrast-preview"
      :style="{ color: foreground, background }"
    >
      <div>
        <b>Aa</b>
        <h2>Readable by design</h2>
        <p>Compare the text with its background at different sizes.</p>
      </div>
    </div>
  </div>
  <div
    v-else-if="id === 'palette' || id === 'tints'"
    class="stack"
  >
    <template v-if="id === 'palette'">
      <div class="fields">
        <label
          >Harmony<select
            :value="spacing"
            @change="shuffle(Number(($event.target as HTMLSelectElement).value))"
          >
            <option value="36">Analogous</option>
            <option value="180">Complementary</option>
            <option value="120">Triadic</option>
            <option value="90">Tetradic</option>
            <option value="0">Monochromatic</option>
          </select></label
        >
        <label
          >Colors · {{ count
          }}<input
            :value="count"
            type="range"
            :min="Math.max(2, locked.filter(Boolean).length)"
            max="12"
            @input="resizePalette(($event.target as HTMLInputElement).valueAsNumber)"
        /></label>
      </div>
      <div class="row apart">
        <div class="row">
          <button
            class="btn"
            :disabled="!past.length"
            title="Undo palette change"
            aria-label="Undo palette change"
            @click="restore(past, future)"
          >
            <Undo2 :size="15" />
          </button>
          <button
            class="btn"
            :disabled="!future.length"
            title="Redo palette change"
            aria-label="Redo palette change"
            @click="restore(future, past)"
          >
            <Redo2 :size="15" />
          </button>
          <span class="note">{{ locked.filter(Boolean).length }} locked</span>
        </div>
        <button
          class="btn primary"
          :disabled="palette.every((_, i) => locked[i])"
          @click="shuffle()"
        >
          <Shuffle :size="16" />Generate palette
        </button>
      </div>
      <div class="swatches editable">
        <div
          v-for="(hex, i) in palette"
          :key="i"
          class="swatch"
        >
          <input
            :value="hex"
            type="color"
            :aria-label="'Palette color ' + (i + 1)"
            @change="setHex(i, $event)"
          />
          <div class="row">
            <input
              class="swatch-hex"
              :aria-label="'Palette hex ' + (i + 1)"
              :value="hex.toUpperCase()"
              spellcheck="false"
              @change="setHex(i, $event)"
              @keydown.enter="($event.target as HTMLInputElement).blur()"
            />
            <button
              class="icon-button"
              :aria-label="(locked[i] ? 'Unlock' : 'Lock') + ' color ' + (i + 1)"
              :aria-pressed="!!locked[i]"
              @click="
                remember();
                locked[i] = !locked[i];
              "
            >
              <Lock
                v-if="locked[i]"
                :size="16"
              /><LockOpen
                v-else
                :size="16"
              />
            </button>
          </div>
          <CopyButton :text="hex" />
        </div>
      </div>
    </template>
    <template v-else>
      <ColorField
        v-model="color"
        label="Base color"
      />
      <PaletteStrip :colors="colors" />
    </template>
    <PaletteExport :colors="colors" />
  </div>
  <div
    v-else
    class="twin"
  >
    <div class="stack">
      <label v-if="id === 'color'"
        >CSS color<input
          v-model="input"
          placeholder="Enter a color in any CSS format"
      /></label>
      <ColorField
        v-else
        v-model="color"
        label="Selected color"
      />
      <div class="stage checkers color-stage"><div :style="{ background: values?.HEX }" /></div>
      <template v-if="id === 'picker'">
        <div class="row">
          <button
            v-if="dropper"
            class="btn"
            @click="pick"
          >
            <Pipette :size="16" />Pick from screen</button
          ><FileDrop
            title="Sample an image"
            accept="image/*"
            compact
            @file="open"
          />
        </div>
        <p
          v-if="loaded"
          class="note"
        >
          Click a pixel to sample its color.
        </p>
        <canvas
          v-show="loaded"
          ref="photo"
          aria-label="Sample uploaded image"
          @click="sample"
        />
        <p
          v-if="error"
          class="error"
        >
          {{ error }}
        </p>
      </template>
    </div>
    <div
      v-if="values"
      class="stack"
    >
      <OutputBox
        v-for="(text, label) in values"
        :key="label"
        :text="text"
        :title="label"
        inline
      />
    </div>
    <p
      v-else
      class="error"
    >
      Enter a valid CSS color, such as #7555FF or rgb(117 85 255).
    </p>
  </div>
</template>

<style scoped>
  @container bench (max-width: 680px) {
    .swatches.editable {
      grid-template-columns: minmax(0, 1fr);
      gap: 6px;
    }
    .swatches.editable .swatch {
      grid-template-columns: minmax(32px, 1fr) minmax(120px, 1.5fr) auto;
      align-items: center;
      padding: 0;
      border: 0;
    }
    .swatches.editable .swatch input[type="color"] {
      height: 36px;
    }
    .swatches .swatch {
      gap: 6px;
      padding: 7px;
    }
  }
  .chip {
    width: 15px;
    height: 15px;
    border: 1px solid #ffffff38;
    border-radius: 4px;
  }
  .swatch .row input.swatch-hex {
    flex: 1;
    padding: 4px;
    min-height: 29px;
    font: 12px var(--mono);
    text-align: center;
  }
  .swatch .icon-button[aria-pressed="true"] {
    color: var(--accent);
    background: var(--tint);
  }

  .color-stage {
    padding: 0;
    min-height: 156px;
  }
  .color-stage div {
    position: absolute;
    inset: 0;
  }
  canvas {
    max-width: 100%;
    cursor: crosshair;
    border-radius: 9px;
  }
  .pass {
    color: var(--good);
  }
  .contrast-preview {
    padding: 30px;
    text-align: center;
  }
  .contrast-preview b {
    font: 650 82px var(--display);
  }
  .contrast-preview p {
    font-size: 16px;
    max-width: 360px;
    margin: 12px auto;
  }
</style>
