<script setup lang="ts">
  const compact = defineModel<boolean>("compact", { required: true });
  const spaces = defineModel<number>("spaces", { required: true });
</script>

<template>
  <label
    >Mode<select v-model="compact">
      <option :value="false">Pretty print</option>
      <option :value="true">Minify</option>
    </select>
  </label>
  <label v-if="!compact"
    >Indentation<select v-model.number="spaces">
      <option
        v-for="n in [2, 4, 8]"
        :key="n"
        :value="n"
      >
        {{ n }} spaces
      </option>
    </select>
  </label>
</template>
