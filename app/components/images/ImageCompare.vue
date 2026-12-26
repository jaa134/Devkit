<script setup lang="ts">
  import { MoveHorizontal } from "@lucide/vue";

  defineProps<{ before: string; after: string; left: string; right: string }>();
  const percent = ref(50);
</script>

<template>
  <div class="stack">
    <div class="stage checkers">
      <div class="comparison">
        <img
          :src="before"
          alt="Before"
          draggable="false"
          :style="{ clipPath: 'inset(0 ' + (100 - percent) + '% 0 0)' }"
        />
        <img
          :src="after"
          alt="After"
          draggable="false"
          :style="{ clipPath: 'inset(0 0 0 ' + percent + '%)' }"
        />
        <span
          class="divider"
          :style="{ left: percent + '%' }"
          ><MoveHorizontal :size="18"
        /></span>
        <input
          v-model.number="percent"
          type="range"
          min="0"
          max="100"
          aria-label="Before and after comparison"
          :aria-valuetext="percent + '% original, ' + (100 - percent) + '% result'"
        />
      </div>
    </div>
    <div class="row apart legend">
      <button
        type="button"
        :aria-pressed="percent === 100"
        @click="percent = 100"
      >
        {{ left }}
      </button>
      <button
        type="button"
        :aria-pressed="percent === 50"
        @click="percent = 50"
      >
        Compare
      </button>
      <button
        type="button"
        :aria-pressed="percent === 0"
        @click="percent = 0"
      >
        {{ right }}
      </button>
    </div>
  </div>
</template>

<style scoped>
  .stage {
    padding: 10px;
    min-height: 155px;
  }
  .comparison {
    position: relative;
    max-width: 100%;
    min-width: 0;
    line-height: 0;
    user-select: none;
  }
  .comparison img + img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: fill;
  }
  .divider {
    width: 2px;
    background: #fff;
    position: absolute;
    inset-block: 0;
    box-shadow: 0 0 6px #000;
    transform: translateX(-50%);
    display: grid;
    align-items: center;
    justify-items: center;
  }
  .divider svg {
    position: absolute;
    box-sizing: content-box;
    padding: 6px;
    background: var(--bg);
    border: 1.5px solid #fff;
    border-radius: 50%;
  }
  .bench .comparison input[type="range"] {
    position: absolute;
    inset: 0;
    margin: 0;
    width: 100%;
    height: 100%;
    cursor: ew-resize;
    opacity: 0;
  }
  .comparison:has(input:focus-visible) {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
  .legend button {
    font-size: 12px;
    font-weight: 580;
    color: var(--quiet);
    padding-block: 5px;
  }
  .legend button:is([aria-pressed="true"], :hover) {
    color: var(--accent);
  }
</style>
