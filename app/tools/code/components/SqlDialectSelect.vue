<script setup lang="ts">
  import type { Dialect } from "~~/lib/code/pretty";

  const dialect = defineModel<Dialect>({ required: true });
</script>

<template>
  <label
    >Dialect<select v-model="dialect">
      <option
        v-for="name in ['sql', 'postgresql', 'mysql', 'sqlite', 'tsql', 'bigquery']"
        :key="name"
        :value="name"
      >
        {{ name.toUpperCase() }}
      </option>
    </select>
  </label>
</template>
