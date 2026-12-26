<script setup lang="ts">
  const model = defineModel<string>({ required: true });
  defineProps<{ label: string }>();
  const hex = ref(model.value);
  watch(model, (value) => (hex.value = value));

  function change() {
    const match = hex.value.trim().match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i)?.[1];
    if (match)
      model.value =
        "#" +
        (match.length === 3
          ? match
              .split("")
              .map((x) => x + x)
              .join("")
          : match);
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
