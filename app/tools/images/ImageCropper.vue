<script setup lang="ts">
  import { useImageSource } from "./useImageSource";
  import { useImageExport } from "./useImageExport";
  import { useImageDimensions } from "./useImageDimensions";
  import { limit } from "~~/lib/images/canvas";

  const image = useImageSource();
  const dimensions = useImageDimensions(image, true);
  const settings = useImageExport(image, "crop", dimensions);
  const { w, h, bounds, resize, dimension, reset, aspect } = dimensions;
  const stage = ref<HTMLElement>();

  function centerCrop() {
    bounds.value.x = Math.floor((w.value - bounds.value.width) / 2);
    bounds.value.y = Math.floor((h.value - bounds.value.height) / 2);
  }

  let drag:
    { sx: number; sy: number; x: number; y: number; width: number; height: number; adjust: boolean } | undefined;

  function startDrag(e: PointerEvent) {
    const target = e.target as HTMLElement;
    drag = { sx: e.clientX, sy: e.clientY, ...bounds.value, adjust: target.tagName === "I" };
    stage.value?.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent) {
    if (!drag || !stage.value) return;
    const dx = ((e.clientX - drag.sx) * w.value) / stage.value.offsetWidth;
    const dy = ((e.clientY - drag.sy) * h.value) / stage.value.offsetHeight;

    if (drag.adjust) {
      resize("width", drag.width + dx);
      if (!aspect.value) resize("height", drag.height + dy);
    } else {
      bounds.value.x = limit(drag.x + dx, w.value - drag.width, 0);
      bounds.value.y = limit(drag.y + dy, h.value - drag.height, 0);
    }
  }
</script>

<template>
  <ImageWorkspace :image="image">
    <label class="wide"
      >Aspect ratio<select
        v-model="aspect"
        @change="reset"
      >
        <option :value="0">Freeform</option>
        <option :value="1">Square · 1:1</option>
        <option :value="4 / 3">4:3</option>
        <option :value="3 / 2">3:2</option>
        <option :value="16 / 9">16:9</option>
        <option :value="9 / 16">9:16</option>
      </select>
    </label>
    <DimensionFields
      :bounds="bounds"
      :dimension="dimension"
    />
    <div class="fields">
      <label
        >Left (px)<input
          type="number"
          min="0"
          :value="bounds.x"
          @input="dimension('x', $event)"
          @change="dimension('x', $event)"
        />
      </label>
      <label
        >Top (px)<input
          type="number"
          min="0"
          :value="bounds.y"
          @input="dimension('y', $event)"
          @change="dimension('y', $event)"
        />
      </label>
    </div>
    <div class="row">
      <button
        class="btn"
        @click="centerCrop"
      >
        Center crop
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
        <div
          ref="stage"
          class="crop-wrap"
          @pointermove="move"
          @lostpointercapture="drag = undefined"
        >
          <img
            :src="source.src"
            alt="Crop area"
            draggable="false"
          />
          <div
            class="selection"
            :style="{
              left: (bounds.x / w) * 100 + '%',
              top: (bounds.y / h) * 100 + '%',
              width: (bounds.width / w) * 100 + '%',
              height: (bounds.height / h) * 100 + '%',
            }"
            @pointerdown.prevent="startDrag"
          >
            <i />
          </div>
        </div>
      </div>
      <p class="note">Drag the selection to move it. Drag the bottom-right corner to resize.</p>
    </template>
  </ImageWorkspace>
</template>

<style scoped>
  .crop-wrap {
    position: relative;
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    touch-action: none;
    user-select: none;
  }
  .crop-wrap img {
    height: auto;
    width: auto;
    max-height: 54vh;
  }
  .selection {
    position: absolute;
    border: 2px solid #fff;
    box-shadow: 0 0 0 3000px #11122399;
    cursor: move;
    background:
      linear-gradient(
        90deg,
        transparent 33%,
        #fff9 33%,
        transparent 33.5%,
        transparent 66%,
        #fff9 66%,
        transparent 66.5%
      ),
      linear-gradient(transparent 33%, #fff9 33%, transparent 33.5%, transparent 66%, #fff9 66%, transparent 66.5%);
  }
  .selection i {
    display: block;
    position: absolute;
    right: -2px;
    bottom: -2px;
    background: #7146ff;
    width: 18px;
    height: 18px;
    cursor: nwse-resize;
    border: 2px solid white;
  }
</style>
