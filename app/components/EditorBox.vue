<script setup lang="ts">
  import { message } from "~~/lib/browser";

  const model = defineModel<string>({ required: true });
  defineProps<{ title?: string; accept?: string; placeholder?: string }>();
  const error = ref("");

  async function load(file: File) {
    error.value = "";

    try {
      model.value = await file.text();
    } catch (e) {
      error.value = message(e);
    }
  }
</script>

<template>
  <div class="stack editor">
    <div class="row apart">
      <strong>{{ title || "Input" }}</strong>
      <div class="row">
        <FileDrop
          v-if="accept"
          compact
          :accept="accept"
          title="Open"
          @file="load"
        /><button
          class="btn"
          @click="
            model = '';
            error = '';
          "
        >
          Clear
        </button>
      </div>
    </div>
    <p
      v-if="error"
      class="error"
    >
      {{ error }}
    </p>
    <textarea
      v-model="model"
      :aria-label="title || 'Input'"
      spellcheck="false"
      :placeholder="placeholder || 'Paste or type here…'"
    />
  </div>
</template>
