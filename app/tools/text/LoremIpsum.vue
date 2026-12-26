<script setup lang="ts">
  import { lorem } from "~~/lib/text";

  const amount = ref(3);
  const output = computed(() => lorem(amount.value));
</script>

<template>
  <div class="stack">
    <label
      >Paragraphs · {{ amount
      }}<input
        v-model.number="amount"
        type="range"
        min="1"
        max="20"
      />
    </label>
    <div class="stack">
      <OutputBox
        :text="output"
        file="output.txt"
      />
    </div>
  </div>
</template>
