<script setup lang="ts">
  const flex = reactive({ direction: "row", justify: "space-between", align: "center", gap: 10 });

  const styles = computed(() => ({
    display: "flex",
    "flex-direction": flex.direction,
    "justify-content": flex.justify,
    "align-items": flex.align,
    gap: flex.gap + "px",
  }));
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label
        >Direction<select v-model="flex.direction">
          <option
            v-for="item in ['row', 'column', 'row-reverse', 'column-reverse']"
            :key="item"
          >
            {{ item }}
          </option>
        </select>
      </label>
      <label
        >Justify content<select v-model="flex.justify">
          <option
            v-for="item in ['flex-start', 'center', 'flex-end', 'space-around', 'space-between', 'space-evenly']"
            :key="item"
          >
            {{ item }}
          </option>
        </select>
      </label>
      <label
        >Align items<select v-model="flex.align">
          <option
            v-for="item in ['stretch', 'center', 'flex-start', 'flex-end', 'baseline']"
            :key="item"
          >
            {{ item }}
          </option>
        </select>
      </label>
      <label
        >Gap · {{ flex.gap }}px<input
          v-model.number="flex.gap"
          type="range"
          min="0"
          max="40"
        />
      </label>
    </div>
    <StylePreview
      variant="flex"
      :styles="styles"
      :items="3"
    />
  </div>
</template>
