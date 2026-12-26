<script setup lang="ts">
  import { swatchValues } from "~~/lib/shared/transfer";
  import { Plus, Trash2 } from "@lucide/vue";

  const colors = ref(["#745aff", "#fc709d"]);

  useIncoming(async ([file]) => {
    const values = swatchValues(await file!.text());
    if (values.length >= 2) colors.value = values.slice(0, 12);
  });

  const angle = ref(120);
  const radial = ref(false);

  const styles = computed(() => ({
    background:
      (radial.value ? "radial-gradient(circle, " : "linear-gradient(" + angle.value + "deg, ") +
      colors.value.join(", ") +
      ")",
  }));
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label
        >Type<select v-model="radial">
          <option :value="false">Linear</option>
          <option :value="true">Radial</option>
        </select>
      </label>
      <label v-if="!radial"
        >Angle · {{ angle }}°<input
          v-model.number="angle"
          type="range"
          min="0"
          max="360"
        />
      </label>
      <div
        v-for="(_, i) in colors"
        :key="i"
        class="row"
      >
        <ColorField
          v-model="colors[i]!"
          :label="'Stop ' + (i + 1)"
        />
        <button
          v-if="colors.length > 2"
          class="icon-button"
          :aria-label="'Remove color ' + (i + 1)"
          @click="colors.splice(i, 1)"
        >
          <Trash2 :size="16" />
        </button>
      </div>
      <button
        v-if="colors.length < 12"
        class="btn"
        @click="colors.push('#ffcc66')"
      >
        <Plus :size="15" />Add color
      </button>
    </div>
    <StylePreview
      variant="gradient"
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
