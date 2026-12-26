<script setup lang="ts">
  import { canvasFor, encode } from "~~/lib/images/canvas";
  import { download, message } from "~~/lib/shared/files";

  const props = defineProps<{ before: HTMLImageElement; after: HTMLImageElement }>();

  const tolerance = ref(0),
    opacity = ref(35),
    view = ref("Changes");

  const preview = ref<HTMLCanvasElement>();

  const changed = ref(0),
    error = ref("");

  const width = computed(() => Math.max(props.before.naturalWidth, props.after.naturalWidth));
  const height = computed(() => Math.max(props.before.naturalHeight, props.after.naturalHeight));
  const total = computed(() => width.value * height.value);

  const mismatch = computed(
    () =>
      props.before.naturalWidth !== props.after.naturalWidth ||
      props.before.naturalHeight !== props.after.naturalHeight,
  );

  watch([() => props.before, () => props.after, tolerance, opacity, preview], (_, __, cleanup) => {
    if (!preview.value) return;

    const timer = setTimeout(() => {
      try {
        error.value = "";

        const w = width.value,
          h = height.value;

        const ctx = canvasFor(w, h);
        ctx.drawImage(props.before, 0, 0);

        const pixels = ctx.getImageData(0, 0, w, h),
          a = pixels.data;

        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(props.after, 0, 0);
        const b = ctx.getImageData(0, 0, w, h).data;
        let count = 0;

        for (let i = 0; i < a.length; i += 4) {
          const x = (i / 4) % w,
            y = Math.floor(i / 4 / w);

          const added =
            (x < props.before.naturalWidth && y < props.before.naturalHeight) !==
            (x < props.after.naturalWidth && y < props.after.naturalHeight);

          if (
            added ||
            Math.max(
              Math.abs(a[i]! - b[i]!),
              Math.abs(a[i + 1]! - b[i + 1]!),
              Math.abs(a[i + 2]! - b[i + 2]!),
              Math.abs(a[i + 3]! - b[i + 3]!),
            ) > tolerance.value
          ) {
            count++;
            a[i] = 255;
            a[i + 1] = 43;
            a[i + 2] = 112;
            a[i + 3] = 255;
          } else {
            a[i] = a[i + 1] = a[i + 2] = (a[i]! + a[i + 1]! + a[i + 2]!) / 3;
            a[i + 3] = (a[i + 3]! * opacity.value) / 100;
          }
        }

        changed.value = count;
        if (!preview.value) return;
        preview.value.width = w;
        preview.value.height = h;
        preview.value.getContext("2d")!.putImageData(pixels, 0, 0);
      } catch (e) {
        error.value = message(e);
      }
    }, 60);

    cleanup(() => clearTimeout(timer));
  });

  async function save() {
    try {
      if (preview.value) download(await encode(preview.value), "pixel-diff.png");
    } catch (e) {
      error.value = message(e);
    }
  }
</script>

<template>
  <div class="stack">
    <div class="fields">
      <label
        >Channel tolerance · {{ tolerance
        }}<input
          v-model.number="tolerance"
          type="range"
          min="0"
          max="255"
      /></label>
      <label
        >Background · {{ opacity }}%<input
          v-model.number="opacity"
          type="range"
          min="0"
          max="100"
      /></label>
      <label
        >Preview<select v-model="view">
          <option>Changes</option>
          <option>Before</option>
          <option>After</option>
        </select></label
      >
    </div>
    <p
      v-if="mismatch"
      class="note"
    >
      Different dimensions. Images align at the top left. Extra pixels count as changes.
    </p>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <div
      v-else
      class="row apart"
    >
      <strong role="status"
        >{{ changed.toLocaleString("en") }} changed pixels · {{ ((100 * changed) / total).toFixed(2) }}%</strong
      >
      <button
        class="btn primary"
        @click="save"
      >
        Download diff PNG
      </button>
    </div>
    <div class="stage checkers">
      <canvas
        v-show="view === 'Changes'"
        ref="preview"
        aria-label="Changed pixels in pink"
      /><img
        v-if="view !== 'Changes'"
        :alt="view"
        :src="view === 'Before' ? before.src : after.src"
      />
    </div>
  </div>
</template>
