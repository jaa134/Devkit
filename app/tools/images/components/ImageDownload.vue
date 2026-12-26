<script setup lang="ts">
  import { Download } from "@lucide/vue";
  import { extension } from "~~/lib/images/canvas";
  import { download, readableSize, message } from "~~/lib/shared/files";
  import type { ImageExport } from "../useImageExport";
  import type { ImageSource } from "~/composables/useImageSource";

  const { settings, image } = defineProps<{ settings: ImageExport; image: ImageSource }>();
  const { file, error } = toRefs(image);
  const { format, output, choices, bounds, change } = toRefs(settings);
  const { id } = useToolPanel();

  function save() {
    if (!output.value || !file.value) return;
    const ext = extension(output.value);
    download(output.value, file.value.name.replace(/\.[^.]+$/, "") + "-" + id + "." + ext);
  }

  async function archive() {
    if (!output.value || !file.value) return;
    const list = choices.value.length ? choices.value : [output.value];
    const stem = file.value.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-") || "image";

    try {
      const { zipSync } = await import("fflate");
      const entries: Record<string, Uint8Array> = {};
      for (const item of list) entries[stem + "." + extension(item)] = new Uint8Array(await item.arrayBuffer());
      download(new Blob([new Uint8Array(zipSync(entries, { level: 0 }))], { type: "application/zip" }), stem + ".zip");
    } catch (e) {
      error.value = message(e);
    }
  }
</script>

<template>
  <div class="row">
    <button
      class="btn primary"
      :disabled="!output"
      @click="save"
    >
      <Download :size="16" />Download
      {{ output ? extension(output).toUpperCase() : format.toUpperCase() }}
    </button>
    <button
      v-if="output && (['image/avif', 'image/webp'].includes(output.type) || choices.length)"
      class="btn"
      @click="archive"
    >
      {{ choices.length ? "All formats ZIP" : "Save ZIP" }}
    </button>
  </div>
  <ImageHandoff
    :id="id"
    :blob="output"
  />
  <p
    v-if="output"
    class="note"
  >
    {{ readableSize(output.size) }}
    · {{ bounds.width }} × {{ bounds.height }} · {{ Math.abs(change) }}%
    {{ change < 0 ? "larger" : "smaller" }}
  </p>
</template>
