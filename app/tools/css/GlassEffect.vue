<script setup lang="ts">
  const color = ref("#ffffff");
  const radius = ref(10);
  const blur = ref(14);
  const opacity = ref(18);
  const border = ref(1);

  const glass = computed(() => ({
    background:
      color.value +
      Math.round(opacity.value * 2.55)
        .toString(16)
        .padStart(2, "0"),
    "backdrop-filter": "blur(" + blur.value + "px)",
    border: border.value + "px solid #ffffff4d",
    "border-radius": radius.value + "px",
  }));

  const css = computed(() => {
    return (
      ".glass" +
      " {\n" +
      Object.entries(glass.value)
        .map(([key, value]) => "  " + key + ": " + value + ";")
        .join("\n") +
      "\n}"
    );
  });
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <ColorField
        v-model="color"
        label="Background"
      />
      <label
        >Radius · {{ radius }}px<input
          v-model.number="radius"
          type="range"
          min="0"
          max="64"
        />
      </label>
      <label
        >Opacity · {{ opacity }}%<input
          v-model.number="opacity"
          type="range"
          min="0"
          max="100"
        />
      </label>
      <label
        >Blur · {{ blur }}px<input
          v-model.number="blur"
          type="range"
          min="0"
          max="50"
        />
      </label>
      <label
        >Border · {{ border }}px<input
          v-model.number="border"
          type="range"
          min="0"
          max="8"
        />
      </label>
    </div>
    <div class="stack">
      <div class="stage demo-stage glass">
        <div
          class="pane"
          :style="glass"
        >
          Backdrop preview
        </div>
      </div>
      <OutputBox
        :text="css"
        title="CSS"
        file="styles.css"
        small
      />
    </div>
  </div>
</template>

<style scoped>
  .demo-stage {
    min-height: 225px;
  }
  .glass {
    background:
      radial-gradient(circle at 65% 15%, #7161d7 0 18%, transparent 18%), linear-gradient(120deg, #203e6f, #108881);
  }
  .pane {
    width: 70%;
    padding: 40px 14px;
    text-align: center;
  }
</style>
