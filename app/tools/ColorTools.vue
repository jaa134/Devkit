<script setup lang="ts">
  import { Pipette, Shuffle, LockOpen, Lock, ArrowLeftRight } from "@lucide/vue";
  import { canvasFor } from "~~/lib/images";
  import { contrast, scale, colorValues, generateColors } from "~~/lib/color";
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

  const css = computed(
    () => ":root {\n" + colors.value.map((hex, i) => "  --color-" + (i + 1) + ": " + hex + ";").join("\n") + "\n}",
  );

  const spacing = ref(36);
  const count = ref(5);
  const error = ref("");
  const photo = ref<HTMLCanvasElement>();
  const loaded = ref(false);

  const dropper = (window as Window & { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } })
    .EyeDropper;

  function shuffle() {
    const next = generateColors(Math.random() * 360, spacing.value, count.value);
    palette.value = next.map((hex, i) => (locked.value[i] ? (palette.value[i] ?? hex) : hex));
  }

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
            v-model.number="spacing"
            @change="shuffle"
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
            v-model.number="count"
            type="range"
            min="3"
            max="8"
            @input="shuffle"
        /></label>
      </div>
      <div class="row apart">
        <p class="note">Select a swatch to edit it. Lock any colors you want to keep.</p>
        <button
          class="btn primary"
          @click="shuffle"
        >
          <Shuffle :size="16" />Generate palette
        </button>
      </div>
      <div class="swatches">
        <div
          v-for="(hex, i) in palette"
          :key="i"
          class="swatch"
        >
          <input
            v-model="palette[i]"
            type="color"
            :aria-label="'Palette color ' + (i + 1)"
          />
          <div class="row">
            {{ hex.toUpperCase()
            }}<button
              class="icon-button"
              :aria-label="(locked[i] ? 'Unlock' : 'Lock') + ' color ' + (i + 1)"
              :aria-pressed="!!locked[i]"
              @click="locked[i] = !locked[i]"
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
    <OutputBox
      title="CSS variables"
      :text="css"
      small
      file="palette.css"
    />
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
