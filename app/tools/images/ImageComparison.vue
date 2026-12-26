<script setup lang="ts">
  import { useImagePair } from "./useImagePair";

  const { files, photos, error, open } = useImagePair();
</script>

<template>
  <div class="stack">
    <MediaInput
      :files="files"
      :error="error"
      multiple
      comparing
      @select="open"
    />
    <template v-if="photos[0] && photos[1]">
      <ImageCompare
        :before="photos[0].src"
        :after="photos[1].src"
        left="Before"
        right="After"
      />

      <button
        class="btn"
        @click="photos = [...photos].reverse()"
      >
        Swap images
      </button>
    </template>
  </div>
</template>
