<script setup lang="ts">
  import { paint, type Stroke } from "~~/lib/images/brush";
  import { canvasFor } from "~~/lib/images/canvas";
  import { transformPixels } from "~~/lib/images/media";
  import { usePixelPreview } from "./usePixelPreview";
  import { useImageSource } from "./useImageSource";

  const image = useImageSource();
  const { source, file, error } = toRefs(image);
  const files = computed(() => (file.value ? [file.value] : []));

  function open(items: File[]) {
    if (items[0]) image.open(items[0]);
  }

  const key = ref("#ffffff");
  const tolerance = ref(40);
  const original = ref(false);

  const brush = ref("sample"),
    brushSize = ref(30);

  const strokes = shallowRef<Stroke[]>([]);
  let drawing: Stroke | undefined;

  watch(source, () => {
    drawing = undefined;
    strokes.value = [];
  });

  const { stage, output } = usePixelPreview(image, {
    dependencies: [key, tolerance, strokes],
    drawing: () => !!drawing,
    render(ctx, img) {
      const { width, height } = ctx.canvas;
      const pixels = ctx.getImageData(0, 0, width, height);
      transformPixels(pixels.data, key.value, tolerance.value);
      ctx.putImageData(pixels, 0, 0);
      for (const stroke of strokes.value) paint(ctx, img, stroke);
    },
  });

  function draw(e: PointerEvent, start = false) {
    const canvas = stage.value,
      img = source.value;

    if (!canvas || !img || brush.value === "sample" || original.value || (!start && !drawing)) return;
    const rect = canvas.getBoundingClientRect();

    const point = {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };

    if (start) {
      canvas.setPointerCapture(e.pointerId);
      drawing = { restore: brush.value === "restore", size: brushSize.value, points: [] };
      output.value = undefined;
    }

    if (!drawing) return;
    drawing.points.push(point);
    paint(canvas.getContext("2d")!, img, { ...drawing, points: drawing.points.slice(-2) });
  }

  function finish() {
    if (!drawing) return;
    strokes.value = [...strokes.value, drawing];
    drawing = undefined;
  }

  function sample(e: MouseEvent) {
    if (brush.value !== "sample" || !source.value) return;
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const img = source.value;
    const ctx = canvasFor(1, 1);

    ctx.drawImage(
      img,
      Math.floor(((e.clientX - rect.left) / rect.width) * img.naturalWidth),
      Math.floor(((e.clientY - rect.top) / rect.height) * img.naturalHeight),
      1,
      1,
      0,
      0,
      1,
      1,
    );

    key.value =
      "#" + [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("");
  }
</script>

<template>
  <div class="stack">
    <MediaInput
      :files="files"
      :error="error"
      hint="Best with a solid background."
      @select="open"
    />
    <div
      v-if="source && file"
      class="split"
    >
      <div class="stack control-grid">
        <ColorField
          v-model="key"
          label="Background"
        />
        <label
          >Tolerance · {{ tolerance
          }}<input
            v-model.number="tolerance"
            type="range"
            min="0"
            max="255"
          />
        </label>
        <label
          >Preview tool<select
            v-model="brush"
            @change="original = false"
          >
            <option value="sample">Pick background</option>
            <option value="restore">Restore brush</option>
            <option value="erase">Erase brush</option>
          </select>
        </label>
        <label v-if="brush !== 'sample'"
          >Brush diameter · {{ brushSize }} px<input
            v-model.number="brushSize"
            type="range"
            min="1"
            max="400"
          />
        </label>
        <div class="row">
          <button
            class="btn"
            :disabled="!strokes.length"
            @click="strokes = strokes.slice(0, -1)"
          >
            Undo stroke
          </button>
          <button
            class="btn"
            :disabled="!strokes.length"
            @click="strokes = []"
          >
            Reset strokes
          </button>
        </div>
        <p class="note">
          {{
            brush === "sample"
              ? "Pick a color in the image to remove matching pixels. Use Restore brush to paint back details."
              : "Drag on the image to paint. Brush sizes use original pixels."
          }}
        </p>
        <label class="inline">
          <input
            v-model="original"
            type="checkbox"
          />Show original</label
        >
        <PngDownload
          :file="file"
          :output="output"
        />
      </div>
      <div class="stage checkers">
        <img
          v-if="original"
          :src="source.src"
          alt="Image preview"
        />
        <canvas
          v-show="!original"
          ref="stage"
          class="sample"
          @pointerdown="draw($event, true)"
          @pointermove="draw($event)"
          @pointerup="finish"
          @pointercancel="finish"
          @lostpointercapture="finish"
          @click="sample"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
  .sample {
    cursor: crosshair;
    touch-action: none;
  }
</style>
