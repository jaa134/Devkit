<script setup lang="ts">
  const grid = reactive({ columns: 3, rows: 2, gap: 12 });

  const styles = computed(() => ({
    display: "grid",
    "grid-template-columns": "repeat(" + grid.columns + ", 1fr)",
    "grid-template-rows": "repeat(" + grid.rows + ", 1fr)",
    gap: grid.gap + "px",
  }));
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label
        v-for="key in ['columns', 'rows', 'gap'] as const"
        :key="key"
        >{{ key[0]!.toUpperCase() + key.slice(1) }} · {{ grid[key] }}{{ key === "gap" ? "px" : ""
        }}<input
          v-model.number="grid[key]"
          type="range"
          :min="key === 'gap' ? 0 : 1"
          :max="key === 'gap' ? 48 : 8"
        />
      </label>
    </div>
    <StylePreview
      variant="grid"
      :styles="styles"
      :items="grid.columns * grid.rows"
    />
  </div>
</template>
