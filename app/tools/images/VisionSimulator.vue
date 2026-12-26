<script setup lang="ts">
  import { matrices, transformPixels } from "~~/lib/images/media";
  import { usePixelPreview } from "./usePixelPreview";
  import { useImageSource } from "./useImageSource";

  const image = useImageSource();
  const { source, file, error } = toRefs(image);
  const files = computed(() => (file.value ? [file.value] : []));

  function open(items: File[]) {
    if (items[0]) image.open(items[0]);
  }

  const mode = ref<keyof typeof matrices>("Deuteranopia");
  const original = ref(false);

  const { stage, output } = usePixelPreview(image, {
    dependencies: [mode],
    render(ctx) {
      const pixels = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
      transformPixels(pixels.data, "#ffffff", 40, matrices[mode.value]);
      ctx.putImageData(pixels, 0, 0);
    },
  });
</script>

<template>
  <div class="stack">
    <MediaInput
      :files="files"
      :error="error"
      @select="open"
    />
    <div
      v-if="source && file"
      class="split"
    >
      <div class="stack">
        <label
          >Simulation<select v-model="mode">
            <option
              v-for="(_, name) in matrices"
              :key="name"
            >
              {{ name }}
            </option>
          </select>
        </label>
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
        />
      </div>
    </div>
  </div>
</template>
