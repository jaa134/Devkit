<script setup lang="ts">
  const title = defineModel<string>("title", { required: true });
  const description = defineModel<string>("description", { required: true });
  const url = defineModel<string>("url", { required: true });
</script>

<template>
  <div class="stack meta-fields">
    <label>Page title · {{ title.length }} characters<input v-model="title" /> </label>
    <label
      >Description · {{ description.length }} characters<textarea
        v-model="description"
        class="tiny"
      />
    </label>
    <label
      >Page URL<input
        v-model="url"
        type="url"
      />
    </label>
    <slot />
  </div>
</template>

<style scoped>
  @container bench (max-width:680px) {
    .meta-fields .tiny {
      min-height: 72px;
    }
  }
</style>
