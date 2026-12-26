<script setup lang="ts">
  const input = useTextInput("oklch(61% 0.21 288)");
</script>

<template>
  <ColorOutputs :color="input">
    <label
      >CSS color<input
        v-model="input"
        placeholder="Enter a color in any CSS format"
      />
    </label>
  </ColorOutputs>
</template>
