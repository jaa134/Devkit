<script setup lang="ts">
  import { typeScale } from "~~/lib/css/design";

  const base = ref(16);
  const ratio = ref(1.2);
  const sizes = computed(() => typeScale(base.value, ratio.value));

  const css = computed(() => {
    return ":root {\n" + sizes.value.map((s) => "  --text-" + s.label + ": " + s.rem + "rem;").join("\n") + "\n}";
  });
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label
        >Base size · {{ base }}px<input
          v-model.number="base"
          type="range"
          min="10"
          max="32"
        />
      </label>
      <label
        >Ratio · {{ ratio
        }}<input
          v-model.number="ratio"
          type="range"
          min="1.05"
          max="1.5"
          step=".005"
        />
      </label>
      <OutputBox
        title="CSS"
        :text="css"
        small
        file="type.css"
      />
    </div>
    <div class="stack">
      <div
        tabindex="0"
        class="scroll"
      >
        <div
          v-for="size in sizes"
          :key="size.label"
          class="type-row"
        >
          <code>{{ size.label }} · {{ size.px }}px</code>
          <span :style="{ fontSize: size.px + 'px' }">Design systems</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .type-row {
    display: grid;
    align-items: center;
    gap: 6px;
    grid-template-columns: 116px auto;
    white-space: nowrap;
    border-bottom: 1px solid var(--line);
    padding: 7px;
  }
  .type-row code {
    font-size: 12px;
    color: var(--quiet);
  }
  @container bench (max-width:680px) {
    .type-row {
      grid-template-columns: minmax(0, 1fr);
      gap: 2px;
      white-space: normal;
      overflow-wrap: anywhere;
    }
  }
</style>
