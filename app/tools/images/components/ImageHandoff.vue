<script setup lang="ts">
  import { ArrowRight, PanelRight } from "@lucide/vue";
  import { tools } from "~~/lib/catalog";

  const {
    transfers: { send },
    partner,
  } = useWorkspace();

  const { blob, id } = defineProps<{ blob: Blob | undefined; id: string }>();

  const destinations = tools.filter(
    (t) =>
      [
        "resize",
        "compress",
        "convert",
        "crop",
        "extract",
        "remove",
        "filter",
        "responsive",
        "vision",
        "exif",
        "favicon",
        "watermark",
        "pixeldiff",
      ].includes(t.id) && t.id !== id,
  );

  const target = ref<string>(destinations[0]!.id);

  function transfer(side = false) {
    if (!blob) return;

    send(
      target.value,
      [new File([blob], "image." + blob.type.split("/")[1], { type: blob.type })],
      side || id === partner.value || target.value === partner.value,
    );
  }
</script>

<template>
  <div class="row handoff">
    <select
      v-model="target"
      aria-label="Next image tool"
    >
      <option
        v-for="t in destinations"
        :key="t.id"
        :value="t.id"
      >
        {{ t.title }}
      </option></select
    ><button
      class="btn"
      :disabled="!blob"
      @click="transfer()"
    >
      Send to <ArrowRight :size="14" />
    </button>
    <button
      v-if="id !== partner && target !== partner"
      class="btn"
      title="Open image in split view"
      aria-label="Open image in split view"
      :disabled="!blob"
      @click="transfer(true)"
    >
      <PanelRight :size="15" />
    </button>
  </div>
</template>

<style scoped>
  .handoff select {
    flex: 1;
    min-width: 125px;
  }
</style>
