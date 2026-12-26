<script setup lang="ts">
  import { readableSize } from "~~/lib/shared/files";
  import type { ImageSource } from "~/composables/useImageSource";

  const { image } = defineProps<{ image: ImageSource }>();
  const { source, file, w, h, error, open } = toRefs(image);
</script>

<template>
  <div class="stack">
    <FileDrop
      v-if="!source"
      accept="image/*"
      title="Drop an image here or click to browse"
      hint="Choose a JPG, PNG, WebP, SVG, or another browser-supported image."
      @file="open"
    />
    <template v-else-if="file">
      <div class="row apart file-details">
        <p class="note">{{ file.name }} · {{ w }} × {{ h }} · {{ readableSize(file.size) }}</p>
        <FileDrop
          compact
          accept="image/*"
          title="Replace image"
          @file="open"
        />
      </div>
      <div class="split">
        <div class="stack image-controls">
          <slot />
        </div>
        <div class="stack">
          <slot
            name="preview"
            :source="source"
            :file="file"
          >
            <div class="stage checkers">
              <img
                :src="source.src"
                alt="Image preview"
              />
            </div>
          </slot>
        </div>
      </div>
      <slot name="extra" />
    </template>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
  .file-details .note {
    flex: 1;
    min-width: 100px;
  }
</style>
