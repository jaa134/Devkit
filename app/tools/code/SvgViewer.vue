<script setup lang="ts">
  import { usePreview } from "./usePreview";

  const input = useTextInput(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">\n  <rect x="8" y="8" width="104" height="104" rx="28" fill="#8057ef"/>\n  <path d="M43 43 26 60l17 17m34-34 17 17-17 17M66 34 54 86" fill="none" stroke="white" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>\n</svg>',
  );

  const checker = ref(false);

  function svg() {
    const doc = new DOMParser().parseFromString(input.value, "image/svg+xml");
    if (doc.querySelector("parsererror") || doc.documentElement.localName !== "svg")
      throw Error("Enter a complete, well-formed SVG document.");
    if (!doc.documentElement.hasAttribute("xmlns"))
      doc.documentElement.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const blob = new Blob([new XMLSerializer().serializeToString(doc.documentElement)], { type: "image/svg+xml" });
    return URL.createObjectURL(blob);
  }

  const { error, result: svgUrl } = usePreview(input, svg, { dispose: (url) => URL.revokeObjectURL(url) });
</script>

<template>
  <div class="stack">
    <div class="twin">
      <EditorBox
        v-model="input"
        title="SVG code"
        accept=".svg"
      />
      <div class="stack">
        <PreviewActions
          extension="svg"
          :input="input"
        />
        <div
          class="stage svg-preview"
          :class="{ checkers: checker }"
        >
          <img
            v-if="svgUrl"
            :src="svgUrl"
            alt="SVG preview"
            @error="error = 'Unable to render this SVG.'"
          />
        </div>
        <label class="inline">
          <input
            v-model="checker"
            type="checkbox"
          />Transparency grid</label
        >
      </div>
    </div>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
  .svg-preview {
    width: 100%;
    height: 340px;
    border: 1px solid var(--line);
    border-radius: 10px;
  }
  .svg-preview img {
    width: 100%;
    height: 290px;
  }
  .error {
    white-space: pre-wrap;
  }
  @container bench (max-width:680px) {
    .svg-preview {
      height: clamp(190px, 32vh, 290px);
    }
    .svg-preview img {
      height: 100%;
      max-height: calc(32vh - 40px);
    }
  }
</style>
