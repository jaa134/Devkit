<script setup lang="ts">
  import { ArrowRight } from "@lucide/vue";
  import { tools } from "~~/lib/catalog";

  const { send } = useWorkspace();
  const { blob, id } = defineProps<{ blob: Blob; id: string }>();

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
      ].includes(t.id) && t.id !== id,
  );

  const target = ref<string>(destinations[0]!.id);

  function transfer() {
    send(target.value, [new File([blob], "image." + blob.type.split("/")[1], { type: blob.type })]);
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
      @click="transfer"
    >
      Send to <ArrowRight :size="14" />
    </button>
  </div>
</template>

<style scoped>
  .handoff select {
    flex: 1;
    min-width: 125px;
  }
</style>
