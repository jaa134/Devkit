<script setup lang="ts">
  import { Shuffle, LockOpen, Lock, Undo2, Redo2 } from "@lucide/vue";
  import { swatchValues } from "~~/lib/shared/transfer";
  import { generateColors, normalizeHex } from "~~/lib/colors";

  const palette = ref(["#384A8F", "#7862E7", "#CD87F6", "#FF90BB", "#FFC59D"]);
  const locked = ref<boolean[]>([]);
  const spacing = ref(36);
  const count = computed(() => palette.value.length);

  function snapshot() {
    return { palette: [...palette.value], locked: [...locked.value], spacing: spacing.value };
  }

  type Snapshot = ReturnType<typeof snapshot>;
  const past = ref<Snapshot[]>([]);
  const future = ref<Snapshot[]>([]);

  function remember() {
    past.value.push(snapshot());
    if (past.value.length > 30) past.value.shift();
    future.value = [];
  }

  function restore(from: Snapshot[], to: Snapshot[]) {
    const state = from.pop();
    if (!state) return;
    to.push(snapshot());
    palette.value = state.palette;
    locked.value = state.locked;
    spacing.value = state.spacing;
  }

  function shuffle(step = spacing.value) {
    remember();
    spacing.value = step;
    const next = generateColors(Math.random() * 360, step, count.value);
    palette.value = next.map((hex, i) => (locked.value[i] ? palette.value[i]! : hex));
  }

  function resizePalette(n: number) {
    remember();
    const next = generateColors(Math.random() * 360, spacing.value, n);

    while (count.value > n) {
      const i = palette.value.findLastIndex((_, index) => !locked.value[index]);
      if (i < 0) break;
      palette.value.splice(i, 1);
      locked.value.splice(i, 1);
    }

    palette.value.push(...next.slice(count.value));
  }

  function setHex(i: number, event: Event) {
    const field = event.target as HTMLInputElement;
    const value = normalizeHex(field.value);

    if (value && value !== palette.value[i]) {
      remember();
      palette.value[i] = value;
    }

    field.value = palette.value[i]!;
  }

  useIncoming(async ([file]) => {
    const value = await file!.text();
    const values = swatchValues(value);
    if (values.length < 2) return;
    remember();
    palette.value = values.slice(0, 12);
    locked.value = [];
  });
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Harmony<select
          :value="spacing"
          @change="shuffle(Number(($event.target as HTMLSelectElement).value))"
        >
          <option value="36">Analogous</option>
          <option value="180">Complementary</option>
          <option value="120">Triadic</option>
          <option value="90">Tetradic</option>
          <option value="0">Monochromatic</option>
        </select>
      </label>
      <label
        >Colors · {{ count
        }}<input
          :value="count"
          type="range"
          :min="Math.max(2, locked.filter(Boolean).length)"
          max="12"
          @input="resizePalette(($event.target as HTMLInputElement).valueAsNumber)"
        />
      </label>
    </div>
    <div class="row apart">
      <div class="row">
        <button
          class="btn"
          :disabled="!past.length"
          title="Undo palette change"
          aria-label="Undo palette change"
          @click="restore(past, future)"
        >
          <Undo2 :size="15" />
        </button>
        <button
          class="btn"
          :disabled="!future.length"
          title="Redo palette change"
          aria-label="Redo palette change"
          @click="restore(future, past)"
        >
          <Redo2 :size="15" />
        </button>
        <span class="note">{{ locked.filter(Boolean).length }} locked</span>
      </div>
      <button
        class="btn primary"
        :disabled="palette.every((_, i) => locked[i])"
        @click="shuffle()"
      >
        <Shuffle :size="16" />Generate palette
      </button>
    </div>
    <div class="swatches editable">
      <div
        v-for="(hex, i) in palette"
        :key="i"
        class="swatch"
      >
        <input
          :value="hex"
          type="color"
          :aria-label="'Palette color ' + (i + 1)"
          @change="setHex(i, $event)"
        />
        <div class="row">
          <input
            class="swatch-hex"
            :aria-label="'Palette hex ' + (i + 1)"
            :value="hex.toUpperCase()"
            spellcheck="false"
            @change="setHex(i, $event)"
            @keydown.enter="($event.target as HTMLInputElement).blur()"
          />
          <button
            class="icon-button"
            :aria-label="(locked[i] ? 'Unlock' : 'Lock') + ' color ' + (i + 1)"
            :aria-pressed="!!locked[i]"
            @click="
              remember();
              locked[i] = !locked[i];
            "
          >
            <Lock
              v-if="locked[i]"
              :size="16"
            />
            <LockOpen
              v-else
              :size="16"
            />
          </button>
        </div>
        <CopyButton :text="hex" />
      </div>
    </div>
    <PaletteExport :colors="palette" />
  </div>
</template>

<style scoped>
  @container bench (max-width: 680px) {
    .swatches.editable {
      grid-template-columns: minmax(0, 1fr);
      gap: 6px;
    }
    .swatches.editable .swatch {
      grid-template-columns: minmax(32px, 1fr) minmax(120px, 1.5fr) auto;
      align-items: center;
      padding: 0;
      border: 0;
    }
    .swatches.editable .swatch input[type="color"] {
      height: 36px;
    }
    .swatches .swatch {
      gap: 6px;
      padding: 7px;
    }
  }
  .swatch .row input.swatch-hex {
    flex: 1;
    padding: 4px;
    min-height: 29px;
    font: 12px var(--mono);
    text-align: center;
  }
  .swatch .icon-button[aria-pressed="true"] {
    color: var(--accent);
    background: var(--tint);
  }
</style>
