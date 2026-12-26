<script setup lang="ts">
  import { Pipette } from "@lucide/vue";
  import { normalizeHex } from "~~/lib/colors";
  import { canvasFor } from "~~/lib/images/canvas";
  import { decodeImage, message } from "~~/lib/shared/files";

  const color = ref("#7654F5");
  const error = ref("");
  const photo = ref<HTMLCanvasElement>();
  const loaded = ref(false);

  const dropper = (window as Window & { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } })
    .EyeDropper;

  useIncoming(async ([file]) => {
    if (file) color.value = normalizeHex(await file.text()) ?? color.value;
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
  <ColorOutputs :color="color">
    <ColorField
      v-model="color"
      label="Selected color"
    />
    <template #image>
      <div class="row">
        <button
          v-if="dropper"
          class="btn"
          @click="pick"
        >
          <Pipette :size="16" />Pick from screen
        </button>
        <FileDrop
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
  </ColorOutputs>
</template>

<style scoped>
  canvas {
    max-width: 100%;
    cursor: crosshair;
    border-radius: 9px;
  }
</style>
