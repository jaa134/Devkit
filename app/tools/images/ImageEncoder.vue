<script setup lang="ts">
  import { useImageSource } from "./useImageSource";
  import { useImageExport } from "./useImageExport";
  import { readableSize } from "~~/lib/shared/files";

  const { id } = useToolPanel();
  const image = useImageSource();
  const settings = useImageExport(image, id === "compress" ? "compress" : "convert");
  const { preview, output } = toRefs(settings);
</script>

<template>
  <ImageWorkspace :image="image">
    <ImageExportSettings
      :settings="settings"
      :error="image.error"
    />
    <ImageDownload
      :image="image"
      :settings="settings"
    />
    <template #preview="{ source, file }">
      <ImageCompare
        :key="source.src"
        :before="source.src"
        :after="preview || source.src"
        :left="'Original · ' + readableSize(file.size)"
        :right="output ? 'Result · ' + readableSize(output.size) : image.error ? 'Unavailable' : 'Processing…'"
      />
    </template>
  </ImageWorkspace>
</template>
