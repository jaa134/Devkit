<script setup lang="ts">
  const speed = ref(650);
  const run = ref(0);
  const control = ref([0.25, 0.1, 0.25, 1]);
  const ease = computed(() => "cubic-bezier(" + control.value.join(", ") + ")");

  function move(index: number, x: number, y: number) {
    control.value[index * 2] = x;
    control.value[index * 2 + 1] = Number((1 - y).toFixed(2));
  }

  const handles = computed(() => [
    [control.value[0]!, 1 - control.value[1]!],
    [control.value[2]!, 1 - control.value[3]!],
  ]);

  const css = computed(() => {
    return "transition: transform " + speed.value + "ms " + ease.value + ";";
  });
</script>

<template>
  <div class="split">
    <div class="stack">
      <PointEditor
        :handles="handles"
        @move="move"
      >
        <path
          d="M0 100L100 0M50 0V100M0 50H100"
          stroke="#444"
          stroke-width=".5"
          stroke-dasharray="2"
        />
        <path
          :d="'M0 100 C' + handles.map((p) => p.map((v) => v * 100).join(' ')).join(' ') + ' 100 0'"
          stroke="var(--accent)"
          fill="none"
          stroke-width="1.4"
        />
        <line
          v-for="(pt, i) in handles"
          :key="i"
          :x1="i * 100"
          :y1="100 - i * 100"
          :x2="pt[0]! * 100"
          :y2="pt[1]! * 100"
          stroke="var(--good)"
          stroke-width=".7"
        />
      </PointEditor>
      <p class="note">Drag a handle to change the curve.</p>
      <div class="coords">
        <label
          v-for="(key, i) in ['X1', 'Y1', 'X2', 'Y2']"
          :key="key"
          >{{ key
          }}<input
            v-model.number="control[i]"
            type="number"
            min="0"
            max="1"
            step=".01"
            @change="control[i] = Math.max(0, Math.min(1, control[i]!))"
          />
        </label>
      </div>
      <PlaybackControls
        v-model="speed"
        @replay="run++"
      />
    </div>
    <div class="stack">
      <div class="stage demo-stage bezier">
        <div class="track">
          <div
            :key="run + ease + speed"
            class="box runner"
            :style="{ animationDuration: speed + 'ms', animationTimingFunction: ease }"
          />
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
  .coords {
    display: grid;
    align-items: center;
    gap: 6px;
  }
  .coords {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .demo-stage.bezier {
    min-height: 140px;
  }
  .track {
    width: 95%;
    height: 40px;
    position: relative;
    border-bottom: 1px solid var(--line);
  }
  .box {
    background: var(--accent);
    width: 60px;
    height: 60px;
    border-radius: 12px;
  }
  .runner {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    position: absolute;
    animation: travel 1s ease both;
  }
  @keyframes travel {
    from {
      left: 0;
    }
    to {
      left: calc(100% - 32px);
    }
  }
</style>
