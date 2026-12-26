<script setup lang="ts">
  import { canvasFor, encode } from "~~/lib/images";
  import { bundle, baseName, matrices, transformPixels, type ExportFormat } from "~~/lib/media";
  import { decodeImage, download, message, readableSize } from "~~/lib/browser";

  const { id } = defineProps<{ id: string }>();
  const isBundle = ["batch", "responsive", "sprite"].includes(id);
  const multiple = ["batch", "sprite", "compare"].includes(id);
  const files = shallowRef<File[]>([]);
  const photos = shallowRef<HTMLImageElement[]>([]);
  const output = shallowRef<Blob>();
  const archive = shallowRef<Awaited<ReturnType<typeof bundle>>>();
  const busy = ref(false);
  const error = ref("");
  const stage = ref<HTMLCanvasElement>();
  const progress = ref(0);
  const format = ref<ExportFormat>("jpeg");
  const quality = ref(82);
  const size = ref(id === "sprite" ? 64 : 1600);
  const columns = ref(4);
  const list = ref("320, 640, 960, 1280, 1920");
  const percent = ref(50);
  const key = ref("#ffffff");
  const tolerance = ref(40);
  const mode = ref<keyof typeof matrices>("Deuteranopia");
  const original = ref(false);
  const filters = reactive({ brightness: 100, contrast: 100, saturate: 100, grayscale: 0, blur: 0, "hue-rotate": 0 });

  const css = computed(() =>
    Object.entries(filters)
      .map(([prop, n]) => prop + "(" + n + (prop === "blur" ? "px" : prop === "hue-rotate" ? "deg" : "%") + ")")
      .join(" "),
  );

  const webp = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp");
  const metadata = ref("");

  let generation = 0;

  function release() {
    for (const image of photos.value) URL.revokeObjectURL(image.src);
    photos.value = [];
  }

  onUnmounted(() => {
    generation++;
    release();
  });

  async function open(items: File[]) {
    const token = ++generation;
    error.value = "";
    archive.value = undefined;
    output.value = undefined;
    metadata.value = "";
    progress.value = 0;
    const chosen = id === "compare" ? items.slice(0, 2) : multiple ? items : items.slice(0, 1);
    files.value = chosen;
    release();
    if (isBundle) return;
    const images: HTMLImageElement[] = [];

    try {
      for (const file of chosen) images.push(await decodeImage(file));

      if (token !== generation) {
        for (const image of images) URL.revokeObjectURL(image.src);
        return;
      }

      photos.value = images;

      if (id === "exif") {
        const { parse } = await import("exifr");
        const result = await parse(chosen[0]!, { tiff: true, gps: true, exif: true, iptc: true, xmp: true });
        if (token === generation)
          metadata.value = result ? JSON.stringify(result, null, 2) : "No readable metadata found.";
      }
    } catch (e) {
      if (!photos.value.length) for (const image of images) URL.revokeObjectURL(image.src);
      if (token === generation) error.value = message(e);
    }
  }

  useIncoming(open);

  function add(file: File) {
    open(id === "compare" && files.value.length === 1 ? [files.value[0]!, file] : [file]);
  }

  function sample(e: MouseEvent) {
    if (id !== "remove" || !photos.value[0]) return;
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const img = photos.value[0];
    const ctx = canvasFor(1, 1);

    ctx.drawImage(
      img,
      Math.floor(((e.clientX - rect.left) / rect.width) * img.naturalWidth),
      Math.floor(((e.clientY - rect.top) / rect.height) * img.naturalHeight),
      1,
      1,
      0,
      0,
      1,
      1,
    );

    key.value =
      "#" + [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  watch(
    [photos, key, tolerance, mode],
    (_, __, cleanup) => {
      const img = photos.value[0];
      if (!img || isBundle || id === "compare" || id === "filter") return;
      output.value = undefined;
      let stale = false;

      const timer = setTimeout(async () => {
        try {
          const ctx = canvasFor(img.naturalWidth, img.naturalHeight);
          const { width, height } = ctx.canvas;
          ctx.drawImage(img, 0, 0);

          if (id !== "exif") {
            const pixels = ctx.getImageData(0, 0, width, height);

            transformPixels(
              pixels.data,
              key.value,
              tolerance.value,
              id === "vision" ? matrices[mode.value] : undefined,
            );

            ctx.putImageData(pixels, 0, 0);
          }

          if (stage.value) {
            stage.value.width = width;
            stage.value.height = height;
            stage.value.getContext("2d")?.drawImage(ctx.canvas, 0, 0);
          }

          const blob = await encode(ctx.canvas);
          if (!stale) output.value = blob;
        } catch (e) {
          if (!stale) error.value = message(e);
        }
      }, 120);

      cleanup(() => {
        clearTimeout(timer);
        stale = true;
      });
    },
    { flush: "post" },
  );

  watch([size, format, quality, columns, list], () => {
    archive.value = undefined;
    error.value = "";
  });

  async function generate() {
    if (
      !Number.isInteger(size.value) ||
      size.value < 1 ||
      size.value > 16384 ||
      !Number.isInteger(columns.value) ||
      columns.value < 1 ||
      columns.value > 100
    ) {
      error.value = "Use a positive integer size and 1–100 columns.";
      return;
    }

    const token = generation;
    error.value = "";
    busy.value = true;
    progress.value = 0;
    archive.value = undefined;

    try {
      const result = await bundle(
        files.value,
        id,
        format.value,
        quality.value,
        size.value,
        list.value,
        columns.value,
        (n) => (progress.value = n),
      );

      if (token === generation) archive.value = result;
    } catch (e) {
      error.value = message(e);
    } finally {
      busy.value = false;
    }
  }
</script>

<template>
  <div class="stack">
    <FileDrop
      v-if="!busy"
      :multiple="multiple"
      :compact="!!files.length"
      accept="image/*"
      :title="
        files.length
          ? id === 'compare' && files.length === 1
            ? 'Choose second image'
            : 'Replace selection'
          : id === 'compare'
            ? 'Choose two images'
            : multiple
              ? 'Select or drop multiple images'
              : 'Choose or drop an image'
      "
      :hint="!files.length && id === 'remove' ? 'Best with a solid background.' : undefined"
      @files="(items) => (items.length === 1 && id === 'compare' ? add(items[0]!) : open(items))"
      @file="add"
    />
    <p
      v-if="files.length"
      class="note"
    >
      {{ files.length > 1 ? files.length + " files" : files[0]?.name }} ·
      {{ readableSize(files.reduce((sum, file) => sum + file.size, 0)) }}
    </p>
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>
    <template v-if="isBundle">
      <div class="fields">
        <label v-if="id === 'responsive'"
          >Widths in pixels<input
            v-model="list"
            :disabled="busy"
        /></label>
        <label v-else
          >{{ id === "sprite" ? "Tile size (px)" : "Maximum width (px)"
          }}<input
            v-model.number="size"
            type="number"
            min="1"
            max="16384"
            :disabled="busy"
        /></label>
        <label v-if="id === 'sprite'"
          >Columns<input
            v-model.number="columns"
            :disabled="busy"
            type="number"
            min="1"
            max="100"
        /></label>
        <template v-else>
          <label
            >Format<select
              v-model="format"
              :disabled="busy"
            >
              <option value="jpeg">JPG</option>
              <option value="png">PNG</option>
              <option
                v-if="webp"
                value="webp"
              >
                WebP
              </option>
            </select></label
          >
          <label v-if="format !== 'png'"
            >Quality · {{ quality }}%<input
              v-model.number="quality"
              type="range"
              min="1"
              max="100"
              :disabled="busy"
          /></label>
        </template>
      </div>
      <p class="note">
        {{
          id === "sprite"
            ? "Each image is fit into a transparent square tile."
            : "Smaller originals keep their width. Duplicate sizes are skipped. JPG uses a white background."
        }}
      </p>
      <div class="row">
        <button
          class="btn primary"
          :disabled="!files.length || busy"
          @click="generate"
        >
          {{ busy ? "Processing " + progress + " / " + files.length : "Generate ZIP" }}
        </button>
        <button
          v-if="archive"
          class="btn"
          @click="download(archive.zip, id + '.zip')"
        >
          Download ZIP · {{ readableSize(archive.zip.size) }}
        </button>
      </div>
      <details v-if="files.length">
        <summary>Files · {{ files.length }}</summary>
        <div class="scroll">
          <p
            v-for="(file, i) in files"
            :key="i"
            class="note"
          >
            {{ file.name }} · {{ readableSize(file.size) }}
          </p>
        </div>
      </details>
      <OutputBox
        v-if="archive"
        :text="archive.markup || archive.files.join('\n')"
        :title="id === 'sprite' ? 'Sprite CSS' : id === 'responsive' ? 'Responsive HTML' : 'Archive contents'"
        small
      />
    </template>
    <template v-else-if="id === 'compare' && photos[0] && photos[1]">
      <div class="comparison">
        <img
          :src="photos[0].src"
          alt="Before"
        />
        <img
          :src="photos[1].src"
          alt="After"
          :style="{ clipPath: 'inset(0 0 0 ' + percent + '%)' }"
        />
        <div :style="{ left: percent + '%' }" />
      </div>
      <label
        >Before / after · {{ percent }}%<input
          v-model.number="percent"
          type="range"
          min="0"
          max="100"
      /></label>
      <button
        class="btn"
        @click="photos = [...photos].reverse()"
      >
        Swap images
      </button>
    </template>
    <div
      v-else-if="photos[0] && id !== 'compare'"
      class="split"
    >
      <div
        class="stack"
        :class="{ 'control-grid': id === 'filter' || id === 'remove' }"
      >
        <template v-if="id === 'remove'">
          <ColorField
            v-model="key"
            label="Background"
          />
          <label
            >Tolerance · {{ tolerance
            }}<input
              v-model.number="tolerance"
              type="range"
              min="0"
              max="255"
          /></label>
          <p class="note">
            Select a pixel in the preview. All matching colors become transparent, including those inside the subject.
          </p>
        </template>
        <label v-else-if="id === 'vision'"
          >Simulation<select v-model="mode">
            <option
              v-for="(_, name) in matrices"
              :key="name"
            >
              {{ name }}
            </option>
          </select></label
        >
        <template v-else-if="id === 'filter'">
          <label
            v-for="(n, prop) in filters"
            :key="prop"
            >{{ prop }} · {{ n }}{{ prop === "blur" ? "px" : prop === "hue-rotate" ? "°" : "%" }}
            <input
              v-model.number="filters[prop]"
              type="range"
              min="0"
              :max="prop === 'blur' ? 25 : prop === 'grayscale' ? 100 : prop === 'hue-rotate' ? 360 : 250"
          /></label>
          <OutputBox
            small
            title="CSS"
            :text="'filter: ' + css + ';'"
          />
        </template>
        <template v-else>
          <OutputBox
            :text="metadata"
            title="Metadata"
            small
          />
          <p class="note">The PNG copy re-encodes the visible pixels, omitting the original photo metadata.</p>
        </template>
        <label
          v-if="id !== 'exif'"
          class="inline"
          ><input
            v-model="original"
            type="checkbox"
          />Show original</label
        >
        <template v-if="id !== 'filter' && output">
          <button
            class="btn primary"
            @click="download(output, baseName(files[0]!) + '-' + id + '.png')"
          >
            Download PNG
          </button>
          <ImageHandoff
            :id="id"
            :blob="output"
          />
        </template>
      </div>
      <div class="stage checkers">
        <img
          v-if="id === 'filter' || original"
          :src="photos[0].src"
          :style="{ filter: id === 'filter' && !original ? css : 'none' }"
          alt="Image preview"
        />
        <canvas
          v-show="id !== 'filter' && !original"
          ref="stage"
          :class="{ sample: id === 'remove' }"
          @click="sample"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
  .sample {
    cursor: crosshair;
  }
  .comparison {
    position: relative;
    overflow: hidden;
    max-width: 100%;
    margin: auto;
  }
  .comparison img {
    max-width: 100%;
    max-height: 52vh;
    display: block;
  }
  .comparison img + img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: fill;
  }
  .comparison div {
    background: white;
    position: absolute;
    top: 0;
    bottom: 0;
    width: 2px;
    box-shadow: 0 0 6px #000;
  }
</style>
