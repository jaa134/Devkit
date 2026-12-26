<script setup lang="ts">
  const inspected = ref<Record<string, string>>({});

  function readDevice() {
    inspected.value = {
      Screen: screen.width + " × " + screen.height,
      Viewport: innerWidth + " × " + innerHeight,
      "Device pixel ratio": String(devicePixelRatio),
      Language: navigator.language,
      "Time zone": Intl.DateTimeFormat().resolvedOptions().timeZone,
      "Color depth": screen.colorDepth + " bits",
      "Touch points": String(navigator.maxTouchPoints),
      Orientation: matchMedia("(orientation: landscape)").matches ? "Landscape" : "Portrait",
      "Reduced motion": matchMedia("(prefers-reduced-motion: reduce)").matches ? "Yes" : "No",
      "Preferred theme": matchMedia("(prefers-color-scheme: dark)").matches ? "Dark" : "Light",
      Pointer: matchMedia("(pointer: coarse)").matches ? "Coarse" : "Fine or unavailable",
    };
  }

  onMounted(() => {
    readDevice();
    window.addEventListener("resize", readDevice);
  });

  onUnmounted(() => window.removeEventListener("resize", readDevice));
</script>

<template>
  <div class="stack">
    <BrowserMetrics :values="inspected" />
    <CopyButton :text="JSON.stringify(inspected, null, 2)" />
    <button
      class="btn"
      @click="readDevice"
    >
      Refresh
    </button>
  </div>
</template>
