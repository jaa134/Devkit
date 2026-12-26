<script setup lang="ts">
  import { safePreview } from "~~/lib/code/format";

  const input = useTextInput(`<style>
 .grid{display:grid;gap:12px;grid-template-columns:repeat(2,1fr)}
 article{background:#333049;padding:18px;border-radius:8px}
 @media(max-width:540px){.grid{grid-template-columns:1fr}}
</style>
<h2>Responsive layout</h2>
<div class="grid"><article>First column</article><article>Second column</article></div>`);

  const width = ref(390);
  const height = ref(650);
  const zoom = ref(100);
</script>

<template>
  <div class="stack">
    <div class="row">
      <button
        v-for="size in [
          [375, 667],
          [390, 844],
          [768, 1024],
          [1280, 800],
          [1440, 900],
        ]"
        :key="size[0]"
        class="btn"
        @click="
          width = size[0]!;
          height = size[1]!;
        "
      >
        {{ size[0] }} × {{ size[1] }}
      </button>
      <button
        class="btn"
        @click="[width, height] = [height, width]"
      >
        Rotate
      </button>
    </div>
    <div class="fields viewport-size">
      <label
        >Width (px)<input
          v-model.number="width"
          type="number"
          min="120"
          max="4096"
        />
      </label>
      <label
        >Height (px)<input
          v-model.number="height"
          type="number"
          min="120"
          max="4096"
        />
      </label>
      <label
        >Zoom · {{ zoom }}%<input
          v-model.number="zoom"
          type="range"
          min="20"
          max="100"
          step="5"
        />
      </label>
    </div>
    <div class="split viewport">
      <div class="stack">
        <EditorBox
          v-model="input"
          title="HTML and CSS"
          accept=".html,.htm"
        />
        <p class="note">Static local HTML only. Scripts and remote assets are disabled.</p>
      </div>
      <div
        tabindex="0"
        class="scroll checkers"
      >
        <div
          :style="{
            width: (Math.min(4096, Math.max(120, width)) * zoom) / 100 + 'px',
            height: (Math.min(4096, Math.max(120, height)) * zoom) / 100 + 'px',
            overflow: 'hidden',
          }"
        >
          <iframe
            title="Responsive preview"
            sandbox=""
            :srcdoc="safePreview(input)"
            :width="Math.min(4096, Math.max(120, width))"
            :height="Math.min(4096, Math.max(120, height))"
            :style="{ transform: 'scale(' + zoom / 100 + ')' }"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  iframe {
    transform-origin: 0 0;
    display: block;
    border: 0;
  }
  .viewport .scroll {
    height: 55vh;
    overflow: auto;
  }
  @container bench (max-width:680px) {
    .bench .fields.viewport-size {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
    .viewport-size label {
      font-size: 12px;
    }
    .viewport .scroll {
      height: clamp(220px, 36vh, 330px);
      border-radius: 8px;
    }
  }
</style>
