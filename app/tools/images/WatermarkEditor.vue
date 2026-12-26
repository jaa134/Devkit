<script setup lang="ts">
  import { canvasFor, encode } from "~~/lib/images/canvas";
  import { decodeImage, download, message } from "~~/lib/shared/files";
  import { baseName } from "~~/lib/images/media";

  const source = shallowRef<HTMLImageElement>(),
    logo = shallowRef<HTMLImageElement>();

  const canvas = ref<HTMLCanvasElement>(),
    output = shallowRef<Blob>();

  const name = ref(""),
    text = ref("© Studio"),
    kind = ref("Text"),
    color = ref("#ffffff");

  const size = ref(26),
    opacity = ref(75),
    x = ref(95),
    y = ref(95),
    error = ref("");

  const revision = [0, 0];

  async function load(file: File, isLogo = false) {
    const index = isLogo ? 1 : 0;
    const ticket = (revision[index] = revision[index]! + 1);

    try {
      error.value = "";
      const img = await decodeImage(file);

      if (ticket !== revision[index]) {
        URL.revokeObjectURL(img.src);
        return;
      }

      const target = isLogo ? logo : source;
      if (target.value) URL.revokeObjectURL(target.value.src);
      target.value = img;
      if (!isLogo) name.value = baseName(file);
    } catch (e) {
      error.value = message(e);
    }
  }

  onUnmounted(() => {
    revision[0] = revision[1] = -1;
    for (const img of [source.value, logo.value]) if (img) URL.revokeObjectURL(img.src);
  });

  useIncoming(([file]) => load(file!));

  function position(e: PointerEvent) {
    if (e.type === "pointermove" && !canvas.value?.hasPointerCapture(e.pointerId)) return;
    const target = canvas.value!;
    target.setPointerCapture(e.pointerId);
    const rect = target.getBoundingClientRect();
    x.value = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) * 100) / rect.width)));
    y.value = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) * 100) / rect.height)));
  }

  watch(
    [source, logo, text, kind, color, opacity, size, x, y, canvas],
    (_, __, cleanup) => {
      const img = source.value,
        preview = canvas.value;

      output.value = undefined;
      if (!preview || !img) return;
      let active = true;
      let timer: ReturnType<typeof setTimeout>;

      cleanup(() => {
        active = false;
        clearTimeout(timer);
      });

      try {
        const w = img.naturalWidth,
          h = img.naturalHeight;

        const ctx = canvasFor(w, h);
        ctx.drawImage(img, 0, 0);
        ctx.globalAlpha = opacity.value / 100;
        const max = (w * size.value) / 100;

        const dx = (width: number) => ((w - width) * x.value) / 100,
          dy = (height: number) => ((h - height) * y.value) / 100;

        if (kind.value === "Text" && text.value.trim()) {
          ctx.font = '600 100px "DM Sans Variable", sans-serif';
          const font = Math.min(h * 0.8, (max * 100) / ctx.measureText(text.value).width);
          ctx.font = "600 " + font + 'px "DM Sans Variable", sans-serif';
          ctx.fillStyle = color.value;
          ctx.textBaseline = "middle";
          ctx.fillText(text.value, dx(ctx.measureText(text.value).width), dy(font) + font / 2);
        } else if (kind.value === "Logo" && logo.value) {
          const mark = logo.value;
          const factor = Math.min(max / mark.naturalWidth, h / mark.naturalHeight);

          const width = mark.naturalWidth * factor,
            height = mark.naturalHeight * factor;

          ctx.drawImage(mark, dx(width), dy(height), width, height);
        }

        preview.width = w;
        preview.height = h;
        preview.getContext("2d")!.drawImage(ctx.canvas, 0, 0);
        if (kind.value === "Logo" ? !logo.value : !text.value.trim()) return;

        timer = setTimeout(async () => {
          try {
            const result = await encode(ctx.canvas);
            if (active) output.value = result;
          } catch (e) {
            if (active) error.value = message(e);
          }
        }, 120);
      } catch (e) {
        error.value = message(e);
      }
    },
    { flush: "post" },
  );
</script>

<template>
  <div class="stack">
    <FileDrop
      :compact="!!source"
      accept="image/*"
      :title="source ? 'Replace image' : 'Choose a base image'"
      @file="load"
    />
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <div
      v-if="source"
      class="split"
    >
      <div class="stack image-controls">
        <label
          >Watermark<select v-model="kind">
            <option>Text</option>
            <option>Logo</option>
          </select></label
        >
        <template v-if="kind === 'Text'"
          ><label>Watermark text<input v-model="text" /></label
          ><ColorField
            v-model="color"
            label="Text color"
        /></template>
        <FileDrop
          v-else
          compact
          accept="image/*"
          title="Choose logo"
          @file="load($event, true)"
        />
        <label
          >Width · {{ size }}%<input
            v-model.number="size"
            type="range"
            min="1"
            max="100"
        /></label>
        <label
          >Opacity · {{ opacity }}%<input
            v-model.number="opacity"
            type="range"
            min="1"
            max="100"
        /></label>
        <div class="fields">
          <label
            >Horizontal · {{ x }}%<input
              v-model.number="x"
              type="range" /></label
          ><label
            >Vertical · {{ y }}%<input
              v-model.number="y"
              type="range"
          /></label>
        </div>
        <button
          class="btn primary"
          :disabled="!output"
          @click="output && download(output, name + '-watermark.png')"
        >
          Download PNG
        </button>
        <ImageHandoff
          id="watermark"
          :blob="output"
        />
      </div>
      <div class="stack">
        <div class="stage checkers">
          <canvas
            ref="canvas"
            @pointerdown="position"
            @pointermove="position"
          />
        </div>
        <p class="note">Drag across the preview to position the watermark.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
  canvas {
    cursor: move;
    touch-action: none;
  }
</style>
