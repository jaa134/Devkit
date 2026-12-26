<script setup lang="ts">
  import { Plus, Trash2 } from "@lucide/vue";
  import { formatHex8, rgb } from "culori";

  const layers = ref([{ x: 0, y: 16, blur: 32, spread: 0, color: "#050119", opacity: 45, inset: false }]);

  const styles = computed(() => ({
    "box-shadow": layers.value
      .map(
        (l) =>
          (l.inset ? "inset " : "") +
          [l.x, l.y, l.blur, l.spread].map((v) => v + "px").join(" ") +
          " " +
          formatHex8({ ...rgb(l.color)!, alpha: l.opacity / 100 }),
      )
      .join(", "),
  }));
</script>

<template>
  <div class="split">
    <div class="stack">
      <div
        v-for="(l, i) in layers"
        :key="i"
        class="stack control-grid"
      >
        <div class="row apart">
          <strong>Layer {{ i + 1 }}</strong>
          <button
            v-if="layers.length > 1"
            class="icon-button"
            :aria-label="'Remove layer ' + (i + 1)"
            @click="layers.splice(i, 1)"
          >
            <Trash2 :size="16" />
          </button>
        </div>
        <ColorField
          v-model="l.color"
          label="Shadow color"
        />
        <label
          v-for="key in ['x', 'y', 'blur', 'spread', 'opacity'] as const"
          :key="key"
          >{{ key[0]!.toUpperCase() + key.slice(1) }} · {{ l[key] }}{{ key === "opacity" ? "%" : "px" }}
          <input
            v-model.number="l[key]"
            type="range"
            :min="key === 'blur' || key === 'opacity' ? 0 : -80"
            max="100"
          />
        </label>
        <label class="inline">
          <input
            v-model="l.inset"
            type="checkbox"
          />Inset</label
        >
      </div>
      <button
        v-if="layers.length < 5"
        class="btn"
        @click="layers.push({ x: 0, y: 5, blur: 10, spread: 0, color: '#000000', opacity: 25, inset: false })"
      >
        <Plus :size="15" />Add shadow
      </button>
    </div>
    <StylePreview
      variant="shadow"
      :styles="styles"
    />
  </div>
</template>

<style scoped>
  .row .color-field {
    flex: 1;
    min-width: 125px;
  }
</style>
