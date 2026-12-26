<script setup lang="ts">
  import { ArrowLeftRight } from "@lucide/vue";
  import { contrast, contrastSuggestion } from "~~/lib/colors";

  const foreground = ref("#D3C2FF");
  const background = ref("#2D1E51");
  const check = computed(() => contrast(foreground.value, background.value));
  const goal = ref(4.5);
  const suggestion = computed(() => contrastSuggestion(foreground.value, background.value, goal.value));
  const priorText = ref("");

  function applySuggestion() {
    if (!suggestion.value) return;
    priorText.value = foreground.value;
    foreground.value = suggestion.value;
  }
</script>

<template>
  <div class="split">
    <div class="stack">
      <ColorField
        v-model="foreground"
        label="Text"
      />
      <ColorField
        v-model="background"
        label="Background"
      />
      <button
        class="btn"
        @click="[foreground, background] = [background, foreground]"
      >
        <ArrowLeftRight :size="16" />Swap colors
      </button>
      <div class="metric">
        <b>{{ check.ratio.toFixed(2) }}:1</b>WCAG 2.2 contrast ratio
      </div>
      <div
        v-for="[label, pass] in [
          ['Normal text · AA', check.aa],
          ['Normal text · AAA', check.aaa],
          ['Large text · AA', check.large],
          ['Large text · AAA', check.aa],
          ['UI components · AA', check.large],
        ]"
        :key="String(label)"
        class="row apart"
      >
        <strong>{{ label }}</strong>
        <strong :class="pass ? 'pass' : 'error'">{{ pass ? "Pass" : "Fail" }}</strong>
      </div>
      <label
        >Text contrast target<select v-model.number="goal">
          <option value="4.5">AA · 4.5 to 1</option>
          <option value="7">AAA · 7 to 1</option>
          <option value="3">Large AA · 3 to 1</option>
        </select>
      </label>
      <template v-if="check.ratio < goal">
        <button
          v-if="suggestion"
          class="btn"
          @click="applySuggestion"
        >
          <span
            class="chip"
            :style="{ background: suggestion }"
          />Use {{ suggestion }} · {{ contrast(suggestion, background).ratio.toFixed(2) }}:1
        </button>
        <p
          v-else
          class="note"
        >
          Change the background to reach this target. No text color alone can meet it.
        </p>
      </template>
      <button
        v-if="priorText"
        class="btn"
        @click="
          foreground = priorText;
          priorText = '';
        "
      >
        <Undo2 :size="15" />Restore text color
      </button>
    </div>
    <div
      class="stage contrast-preview"
      :style="{ color: foreground, background }"
    >
      <div>
        <b>Aa</b>
        <h2>Readable by design</h2>
        <p>Compare the text with its background at different sizes.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .chip {
    width: 15px;
    height: 15px;
    border: 1px solid #ffffff38;
    border-radius: 4px;
  }
  .pass {
    color: var(--good);
  }
  .contrast-preview {
    padding: 30px;
    text-align: center;
  }
  .contrast-preview b {
    font: 650 82px var(--display);
  }
  .contrast-preview p {
    font-size: 16px;
    max-width: 360px;
    margin: 12px auto;
  }
</style>
