<script setup lang="ts">
  import { X } from "@lucide/vue";

  defineProps<{ title: string }>();
  const { mode } = useWorkspace();
  const dialog = ref<HTMLDialogElement>();
  onMounted(() => dialog.value?.showModal());
  onBeforeUnmount(() => dialog.value?.close());
</script>

<template>
  <dialog
    ref="dialog"
    :aria-label="title"
    @click.self="mode = undefined"
    @cancel="mode = undefined"
  >
    <div class="dialog-body stack">
      <div class="row apart">
        <h2>{{ title }}</h2>
        <button
          class="icon-button"
          aria-label="Close dialog"
          @click="mode = undefined"
        >
          <X :size="17" />
        </button>
      </div>
      <div class="stack preferences">
        <slot />
      </div>
    </div>
  </dialog>
</template>

<style scoped>
  .preferences {
    padding: 0;
    border: none;
    box-shadow: none;
  }
</style>
