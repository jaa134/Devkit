<script setup lang="ts">
  const speed = ref(650);
  const run = ref(0);
  const from = ref(40);
  const scale = ref(90);
  const rotate = ref(0);
  const fade = ref(true);
  const repeat = ref(false);
  const timing = computed(() => speed.value + "ms ease-in-out " + (repeat.value ? "infinite alternate" : "both"));

  const start = computed(
    () => "translateY(" + from.value + "px) scale(" + scale.value / 100 + ") rotate(" + rotate.value + "deg)",
  );

  const css = computed(() => {
    return (
      "@keyframes enter {\n  from { opacity: " +
      (fade.value ? 0 : 1) +
      "; transform: " +
      start.value +
      "; }\n  to { opacity: 1; transform: none; }\n}\n\n.element {\n  animation: enter " +
      timing.value +
      ";\n}"
    );
  });
</script>

<template>
  <div class="split">
    <div class="stack control-grid">
      <label
        >Translate Y · {{ from }}px<input
          v-model.number="from"
          type="range"
          min="-100"
          max="100"
        />
      </label>
      <label
        >Scale · {{ scale }}%<input
          v-model.number="scale"
          type="range"
          min="0"
          max="200"
        />
      </label>
      <label
        >Rotation · {{ rotate }}°<input
          v-model.number="rotate"
          type="range"
          min="-360"
          max="360"
        />
      </label>
      <div class="row">
        <label class="inline">
          <input
            v-model="fade"
            type="checkbox"
          />Fade in</label
        >
        <label class="inline">
          <input
            v-model="repeat"
            type="checkbox"
          />Repeat</label
        >
      </div>
      <PlaybackControls
        v-model="speed"
        @replay="run++"
      />
    </div>
    <div class="stack">
      <div class="stage demo-stage animation">
        <div
          :key="run + css"
          class="box motion"
          :style="{
            '--duration': speed + 'ms',
            '--repeat': repeat ? 'infinite' : '1',
            '--direction': repeat ? 'alternate' : 'normal',
            '--start': start,
            '--fade': fade ? 0 : 1,
          }"
        />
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
  .box {
    background: var(--accent);
    width: 60px;
    height: 60px;
    border-radius: 12px;
  }
  .motion {
    animation: enter var(--duration) ease-in-out var(--repeat) var(--direction) both;
  }
  @keyframes enter {
    from {
      transform: var(--start);
      opacity: var(--fade);
    }
    to {
      transform: none;
      opacity: 1;
    }
  }
</style>
