<script setup lang="ts">
  import { Check, Copy } from "@lucide/vue";

  const { remember } = useWorkspace().snippets;
  const props = defineProps<{ text: string; label?: string }>();
  const state = ref("");
  let timer: ReturnType<typeof setTimeout>;

  async function copy() {
    try {
      await navigator.clipboard.writeText(props.text);
      remember(props.text);
      state.value = "Copied";
    } catch {
      state.value = "Copy unavailable";
    }

    clearTimeout(timer);
    timer = setTimeout(() => (state.value = ""), 1800);
  }

  onUnmounted(() => clearTimeout(timer));
</script>

<template>
  <button
    type="button"
    class="btn copy"
    :disabled="!text"
    aria-live="polite"
    @click="copy"
  >
    <Check
      v-if="state === 'Copied'"
      :size="15"
    /><Copy
      v-else
      :size="15"
    />{{ state || label || "Copy" }}
  </button>
</template>
