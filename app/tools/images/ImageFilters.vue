<script setup lang="ts">
  import { useImageSource } from "./useImageSource";

  const image = useImageSource();
  const { source, file, error } = toRefs(image);
  const files = computed(() => (file.value ? [file.value] : []));

  function open(items: File[]) {
    if (items[0]) image.open(items[0]);
  }

  const original = ref(false);
  const filters = reactive({ brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, "hue-rotate": 0 });

  const css = computed(() =>
    Object.entries(filters)
      .map(([prop, n]) => prop + "(" + n + (prop === "blur" ? "px" : prop === "hue-rotate" ? "deg" : "%") + ")")
      .join(" "),
  );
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
      <div class="stack control-grid">
        <label
          v-for="(n, prop) in filters"
          :key="prop"
          >{{ prop }} · {{ n }}{{ prop === "blur" ? "px" : prop === "hue-rotate" ? "°" : "%" }}
          <input
            v-model.number="filters[prop]"
            type="range"
            min="0"
            :max="prop === 'blur' ? 25 : prop === 'grayscale' ? 100 : prop === 'hue-rotate' ? 360 : 250"
          />
        </label>
        <OutputBox
          small
          title="CSS"
          :text="'filter: ' + css + ';'"
        />
        <label class="inline">
          <input
            v-model="original"
            type="checkbox"
          />Show original</label
        >
      </div>
      <div class="stage checkers">
        <img
          :src="source.src"
          :style="{ filter: original ? 'none' : css }"
          alt="Image preview"
        />
      </div>
    </div>
  </div>
</template>
