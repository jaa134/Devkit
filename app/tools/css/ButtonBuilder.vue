<script setup lang="ts">
  const color = ref("#7052d7");
  const ink = ref("#ffffff");
  const label = ref("Continue");
  const radius = ref(10);
  const padding = ref(20);
  const height = ref(10);

  const button = computed(() => ({
    background: color.value,
    color: ink.value,
    padding: height.value + "px " + padding.value + "px",
    "border-radius": radius.value + "px",
    border: "none",
    "font-weight": "600",
    cursor: "pointer",
  }));

  const css = computed(() => {
    return (
      ".button" +
      " {\n" +
      Object.entries(button.value)
        .map(([key, value]) => "  " + key + ": " + value + ";")
        .join("\n") +
      "\n}"
    );
  });
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label>Label<input v-model="label" /> </label>
      <ColorField
        v-model="color"
        label="Background"
      />
      <ColorField
        v-model="ink"
        label="Text"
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
        >Horizontal padding · {{ padding }}px<input
          v-model.number="padding"
          type="range"
          min="0"
          max="64"
        />
      </label>
      <label
        >Vertical padding · {{ height }}px<input
          v-model.number="height"
          type="range"
          min="0"
          max="40"
        />
      </label>
    </div>
    <div class="stack">
      <div class="stage demo-stage button">
        <button
          type="button"
          :style="button"
        >
          {{ label }}
        </button>
      </div>
      <OutputBox
        :text="css"
        title="CSS"
        file="styles.css"
        small
      />
      <OutputBox
        title="HTML"
        small
        :text="
          '<button class=&quot;button&quot;>' +
          label.replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;') +
          '&lt;/button>'
        "
      />
    </div>
  </div>
</template>

<style scoped>
  .demo-stage {
    min-height: 225px;
  }
</style>
