<script setup lang="ts">
  import { reactComponent } from "~~/lib/code/markup";

  const input = useTextInput('<label for="email" class="field">Email<input id="email" type="email" required></label>');
  const name = ref("Field");
  const file = computed(() => name.value + ".jsx");

  const { error, result, busy } = usePreview(
    input,
    () => {
      if (!/^[A-Z]\w*$/.test(name.value)) throw Error("Use a component name starting with an uppercase letter.");
      return reactComponent(input.value, name.value);
    },
    { dependencies: [name], delay: 140 },
  );
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label>Component name<input v-model.trim="name" /> </label>
    </div>
    <div class="twin">
      <EditorBox
        v-model="input"
        accept=".html"
      />
      <OutputBox
        :text="result"
        :file="file"
        :title="busy ? 'Processing…' : 'Output'"
      />
    </div>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <p class="note">Review generated markup before using it. Inline event handlers are omitted.</p>
  </div>
</template>
