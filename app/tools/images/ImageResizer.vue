<script setup lang="ts">
  import { useImageSource } from "./useImageSource";
  import { useImageExport } from "./useImageExport";
  import { useImageDimensions } from "./useImageDimensions";
  import { limit } from "~~/lib/images/canvas";

  const image = useImageSource();
  const dimensions = useImageDimensions(image, false);
  const settings = useImageExport(image, "resize", dimensions);
  const { w, h, bounds, resize, dimension, reset, preset, lock } = dimensions;

  const presets = [
    { title: "Instagram square", width: 1080, height: 1080 },
    { title: "Instagram portrait", width: 1080, height: 1350 },
    { title: "Stories & Reels", width: 1080, height: 1920 },
    { title: "Open Graph", width: 1200, height: 630 },
    { title: "YouTube thumbnail", width: 1280, height: 720 },
    { title: "LinkedIn banner", width: 1584, height: 396 },
    { title: "X header", width: 1500, height: 500 },
  ];

  function applyPreset() {
    const item = presets.find((p) => p.title === preset.value);

    if (!item) {
      reset();
      return;
    }

    bounds.value = { x: 0, y: 0, width: item.width, height: item.height };
  }

  function percentage(e: Event) {
    const input = e.target as HTMLInputElement;
    scaleImage(limit(input.valueAsNumber, 1000));
    input.value = String(Math.round((100 * bounds.value.width) / w.value));
  }

  function scaleImage(percent: number) {
    preset.value = "";
    const factor = Math.min(percent / 100, 16384 / Math.max(w.value, h.value));
    bounds.value = { x: 0, y: 0, width: limit(w.value * factor, 16384), height: limit(h.value * factor, 16384) };
  }
</script>

<template>
  <ImageWorkspace :image="image">
    <label class="wide"
      >Social preset<select
        v-model="preset"
        @change="applyPreset"
      >
        <option value="">Custom dimensions</option>
        <option
          v-for="p in presets"
          :key="p.title"
          :value="p.title"
        >
          {{ p.title }} · {{ p.width }} × {{ p.height }}
        </option>
      </select>
    </label>
    <p
      v-if="preset"
      class="note"
    >
      Cropped from the center to fit without stretching.
    </p>
    <DimensionFields
      :bounds="bounds"
      :dimension="dimension"
    />
    <label class="inline">
      <input
        v-model="lock"
        type="checkbox"
        @change="lock && resize('width', bounds.width)"
      />Keep aspect ratio</label
    >
    <label
      >Scale (%)<input
        type="number"
        min="1"
        max="1000"
        :value="Math.round((100 * bounds.width) / w)"
        @change="percentage"
      />
    </label>
    <div class="row">
      <button
        v-for="n in [25, 50, 75]"
        :key="n"
        class="btn"
        @click="scaleImage(n)"
      >
        {{ n }}%
      </button>
      <button
        class="btn"
        @click="reset"
      >
        Reset dimensions
      </button>
    </div>
    <ImageExportSettings
      :settings="settings"
      :error="image.error"
    />
    <ImageDownload
      :image="image"
      :settings="settings"
    />
    <template #preview="{ source }">
      <div class="stage checkers">
        <img
          :src="settings.preview || source.src"
          alt="Image preview"
        />
      </div>
    </template>
  </ImageWorkspace>
</template>
