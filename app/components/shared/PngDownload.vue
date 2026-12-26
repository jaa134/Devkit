<script setup lang="ts">
  import { download } from "~~/lib/shared/files";
  import { baseName } from "~~/lib/images/media";

  defineProps<{ file: File; output?: Blob }>();
  const { id } = useToolPanel();
</script>

<template>
  <template v-if="output">
    <button
      class="btn primary"
      @click="download(output, baseName(file) + '-' + id + '.png')"
    >
      Download PNG
    </button>
    <ImageHandoff
      :id="id"
      :blob="output"
    />
  </template>
</template>
