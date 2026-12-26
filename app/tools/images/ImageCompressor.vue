<script setup lang="ts">
  import { useImageExport } from "./useImageExport";
  import { readableSize } from "~~/lib/shared/files";

  const image = useImageSource();

  const settings = useImageExport(image, { compare: true, initialFormat: (_, lossy) => lossy });
  const { format, mode, budgeted, target, resultQuality, preview, output } = toRefs(settings);
</script>

<template>
  <ImageWorkspace :image="image">
    <ImageExportSettings
      wide-quality
      :settings="settings"
      :error="image.error"
    >
      <template #default>
        <label v-if="format !== 'png' && format !== 'auto'"
          >Compression
          <select v-model="mode">
            <option value="quality">Set quality</option>
            <option value="size">Target file size</option>
          </select>
        </label>
        <template v-if="budgeted">
          <label
            >Target size (KB)<input
              v-model.number="target"
              type="number"
              min="1"
              step="1"
            />
          </label>
          <p
            v-if="!image.error"
            class="note"
            role="status"
          >
            {{ resultQuality ? "Selected quality · " + resultQuality + "%" : "Finding a quality setting…" }}
          </p>
          <p
            v-if="output && output.size > target * 1024"
            class="error"
            role="status"
          >
            Target exceeded. Raise the limit or resize the image. The download is {{ readableSize(output.size) }}.
          </p>
        </template>
      </template>
      <template #lossless>
        <p
          v-if="format === 'png'"
          class="note"
        >
          PNG uses lossless encoding. Choose a lossy format to adjust quality.
        </p>
      </template>
    </ImageExportSettings>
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
