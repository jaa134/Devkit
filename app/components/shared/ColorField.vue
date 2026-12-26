<script setup lang="ts">
  import { normalizeHex } from "~~/lib/colors";

  const model = defineModel<string>({ required: true });
  defineProps<{ label: string }>();
  const hex = ref(model.value);
  watch(model, (value) => (hex.value = value));

  function change() {
    const match = normalizeHex(hex.value);
    if (match) model.value = match;
    hex.value = model.value;
  }
</script>

<template>
  <div class="color-field">
    <label
      >{{ label
      }}<input
        v-model="hex"
        :aria-label="label + ' hex'"
        spellcheck="false"
        @change="change"
        @keydown.enter="change"
    /></label>
    <input
      v-model="model"
      type="color"
      :aria-label="label + ' picker'"
    />
  </div>
</template>
