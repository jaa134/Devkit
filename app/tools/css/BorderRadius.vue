<script setup lang="ts">
  const corners = ref([18, 46, 16, 60]);

  const styles = computed(() => ({ "border-radius": corners.value.map((v) => v + "px").join(" ") }));
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label
        v-for="(key, i) in ['Top left', 'Top right', 'Bottom right', 'Bottom left']"
        :key="key"
        >{{ key }} · {{ corners[i] }}px<input
          v-model.number="corners[i]"
          type="range"
          min="0"
          max="140"
        />
      </label>
    </div>
    <StylePreview
      variant="radius"
      :styles="styles"
    />
  </div>
</template>
