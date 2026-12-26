<script setup lang="ts">
  import { Download } from "@lucide/vue";
  import { decodeImage, download, message, readableSize } from "~~/lib/browser";
  import {
    canvasFor,
    cropFor,
    encode,
    cover,
    smallestImage,
    extension,
    extractColors,
    fitImage,
    iconPack,
    limit,
  } from "~~/lib/images";

  const { id } = useToolPanel();
  const source = shallowRef<HTMLImageElement>();
  const file = shallowRef<File>();
  const output = shallowRef<Blob>();
  const preview = ref("");
  const error = ref("");
  const format = ref("png");
  const canWebp = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp");
  const quality = ref(80);
  const lock = ref(true);
  const compare = id === "compress" || id === "convert";
  const mode = ref("quality");
  const target = ref(100);
  const resultQuality = ref<number>();

  const budgeted = computed(
    () => id === "compress" && mode.value === "size" && format.value !== "png" && format.value !== "auto",
  );

  const count = ref(6);
  const choices = shallowRef<Blob[]>([]);
  const preset = ref("");

  const presets = [
    { title: "Instagram square", width: 1080, height: 1080 },
    { title: "Instagram portrait", width: 1080, height: 1350 },
    { title: "Stories & Reels", width: 1080, height: 1920 },
    { title: "Open Graph", width: 1200, height: 630 },
    { title: "YouTube thumbnail", width: 1280, height: 720 },
    { title: "LinkedIn banner", width: 1584, height: 396 },
    { title: "X header", width: 1500, height: 500 },
  ];

  function applyPreset() {
    const item = presets.find((p) => p.title === preset.value);

    if (!item) {
      reset();
      return;
    }

    bounds.value = { x: 0, y: 0, width: item.width, height: item.height };
  }

  const aspect = ref(0);
  const w = computed(() => source.value?.naturalWidth || 1);
  const h = computed(() => source.value?.naturalHeight || 1);
  const bounds = ref({ width: 1, height: 1, x: 0, y: 0 });
  const colors = computed(() => (source.value && id === "extract" ? extractColors(source.value, count.value) : []));
  const stage = ref<HTMLElement>();

  const change = computed(() =>
    output.value && file.value ? Math.round(100 * (1 - output.value.size / file.value.size)) : 0,
  );

  let version = 0;
  let loading = 0;
  let timer: ReturnType<typeof setTimeout>;

  function clearOutput() {
    version++;
    clearTimeout(timer);
    output.value = undefined;
    choices.value = [];
    resultQuality.value = undefined;
    if (preview.value) URL.revokeObjectURL(preview.value);
    preview.value = "";
  }

  function reset() {
    preset.value = "";

    bounds.value =
      id === "crop" ? cropFor(w.value, h.value, aspect.value) : { width: w.value, height: h.value, x: 0, y: 0 };
  }

  async function open(next: File) {
    const current = ++loading;
    error.value = "";

    try {
      const img = await decodeImage(next);

      if (current !== loading) {
        URL.revokeObjectURL(img.src);
        return;
      }

      if (source.value) URL.revokeObjectURL(source.value.src);
      source.value = img;
      file.value = next;

      format.value =
        id === "compress"
          ? canWebp
            ? "webp"
            : "jpeg"
          : next.type === "image/jpeg" && id !== "convert"
            ? "jpeg"
            : "png";

      if (id === "convert" && next.type === "image/png") format.value = canWebp ? "webp" : "jpeg";
      aspect.value = 0;
      target.value = Math.max(1, Math.floor((next.size * 0.75) / 1024));
      reset();
    } catch (e) {
      if (current === loading) error.value = message(e);
    }
  }

  function resize(key: "width" | "height", value: number) {
    preset.value = "";
    const rect = bounds.value;
    const cropping = id === "crop";
    const ratio = cropping ? aspect.value : lock.value ? w.value / h.value : 0;
    const maxWidth = cropping ? w.value - rect.x : 16384;
    const maxHeight = cropping ? h.value - rect.y : 16384;

    if (key === "width") {
      rect.width = limit(value, ratio ? Math.min(maxWidth, Math.floor(maxHeight * ratio)) : maxWidth);
      if (ratio) rect.height = limit(rect.width / ratio, maxHeight);
    } else {
      rect.height = limit(value, ratio ? Math.min(maxHeight, Math.floor(maxWidth / ratio)) : maxHeight);
      if (ratio) rect.width = limit(rect.height * ratio, maxWidth);
    }
  }

  function dimension(key: "width" | "height" | "x" | "y", e: Event) {
    const input = e.target as HTMLInputElement;
    // Keep valid edits through an asynchronous preview refresh, even before blur.
    if (e.type === "input" && (!input.validity.valid || !Number.isFinite(input.valueAsNumber))) return;

    const rect = bounds.value;
    if (key === "x" || key === "y")
      rect[key] = limit(input.valueAsNumber, key === "x" ? w.value - rect.width : h.value - rect.height, 0);
    else resize(key, input.valueAsNumber);
    if (e.type === "change") input.value = String(rect[key]);
  }

  function percentage(e: Event) {
    const input = e.target as HTMLInputElement;
    scaleImage(limit(input.valueAsNumber, 1000));
    input.value = String(Math.round((100 * bounds.value.width) / w.value));
  }

  function scaleImage(percent: number) {
    preset.value = "";
    const factor = Math.min(percent / 100, 16384 / Math.max(w.value, h.value));
    bounds.value = { x: 0, y: 0, width: limit(w.value * factor, 16384), height: limit(h.value * factor, 16384) };
  }

  function centerCrop() {
    bounds.value.x = Math.floor((w.value - bounds.value.width) / 2);
    bounds.value.y = Math.floor((h.value - bounds.value.height) / 2);
  }

  let drag:
    { sx: number; sy: number; x: number; y: number; width: number; height: number; adjust: boolean } | undefined;

  function startDrag(e: PointerEvent) {
    const target = e.target as HTMLElement;
    drag = { sx: e.clientX, sy: e.clientY, ...bounds.value, adjust: target.tagName === "I" };
    stage.value?.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent) {
    if (!drag || !stage.value) return;
    const dx = ((e.clientX - drag.sx) * w.value) / stage.value.offsetWidth;
    const dy = ((e.clientY - drag.sy) * h.value) / stage.value.offsetHeight;

    if (drag.adjust) {
      resize("width", drag.width + dx);
      if (!aspect.value) resize("height", drag.height + dy);
    } else {
      bounds.value.x = limit(drag.x + dx, w.value - drag.width, 0);
      bounds.value.y = limit(drag.y + dy, h.value - drag.height, 0);
    }
  }

  async function render() {
    const img = source.value;
    if (!img || id === "extract") return;
    clearOutput();
    error.value = "";
    const current = version;

    timer = setTimeout(async () => {
      try {
        const { width, height, x, y } = bounds.value;
        let result: Blob;

        if (id === "favicon") {
          result = await iconPack(img);
        } else {
          const ctx = canvasFor(width, height);

          if (format.value === "jpeg") {
            ctx.fillStyle = "white";
            ctx.fillRect(0, 0, width, height);
          }

          const src = preset.value
            ? cover(w.value, h.value, width, height)
            : { x, y, width: id === "crop" ? width : w.value, height: id === "crop" ? height : h.value };

          ctx.drawImage(img, src.x, src.y, src.width, src.height, 0, 0, width, height);

          if (format.value === "auto") {
            const encoded = await smallestImage(ctx.canvas, quality.value);
            if (current !== version) return;
            choices.value = encoded;
            result = encoded[0]!;
          } else if (budgeted.value) {
            const type = format.value;

            const option = await fitImage(
              target.value * 1024,
              (q) => encode(ctx.canvas, type, q),
              () => version === current,
            );

            if (!option || current !== version) return;
            result = option.blob;
            resultQuality.value = option.quality;
          } else result = await encode(ctx.canvas, format.value, quality.value);
        }

        if (current !== version) return;
        output.value = result;
        if (id !== "favicon") preview.value = URL.createObjectURL(result);
      } catch (e) {
        if (current === version) error.value = message(e);
      }
    }, 110);
  }

  watch([source, bounds, format, quality, budgeted, target], render, { deep: true });

  function save() {
    if (!output.value || !file.value) return;
    const ext = id === "favicon" ? "zip" : extension(output.value);
    download(output.value, file.value.name.replace(/\.[^.]+$/, "") + "-" + id + "." + ext);
  }

  async function archive() {
    if (!output.value || !file.value) return;
    const list = choices.value.length ? choices.value : [output.value];
    const stem = file.value.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-") || "image";

    try {
      const { zipSync } = await import("fflate");
      const entries: Record<string, Uint8Array> = {};
      for (const item of list) entries[stem + "." + extension(item)] = new Uint8Array(await item.arrayBuffer());
      download(new Blob([new Uint8Array(zipSync(entries, { level: 0 }))], { type: "application/zip" }), stem + ".zip");
    } catch (e) {
      error.value = message(e);
    }
  }

  onUnmounted(() => {
    loading++;
    clearOutput();
    if (source.value) URL.revokeObjectURL(source.value.src);
  });

  useIncoming((files) => open(files[0]!));
</script>

<template>
  <div class="stack">
    <FileDrop
      v-if="!source"
      accept="image/*"
      title="Drop an image here or click to browse"
      hint="Choose a JPG, PNG, WebP, SVG, or another browser-supported image."
      @file="open"
    />
    <template v-else-if="file">
      <div class="row apart file-details">
        <p class="note">{{ file.name }} · {{ w }} × {{ h }} · {{ readableSize(file.size) }}</p>
        <FileDrop
          compact
          accept="image/*"
          title="Replace image"
          @file="open"
        />
      </div>
      <div class="split">
        <div class="stack image-controls">
          <template v-if="id === 'extract'">
            <label
              >Number of colors · {{ count
              }}<input
                v-model.number="count"
                type="range"
                min="2"
                max="12"
            /></label>
            <p class="note">Transparent pixels are skipped. Simple graphics may contain fewer distinct colors.</p>
            <CopyButton
              :text="colors.join(', ')"
              label="Copy all colors"
            />
          </template>
          <template v-else-if="id === 'favicon'">
            <h3>PNG icon set</h3>
            <p class="note">
              Download six square PNGs at 16, 32, 48, 180, 192, and 512 pixels. Non-square images get transparent
              padding.
            </p>
          </template>
          <template v-else>
            <label
              v-if="id === 'resize'"
              class="wide"
              >Social preset<select
                v-model="preset"
                @change="applyPreset"
              >
                <option value="">Custom dimensions</option>
                <option
                  v-for="p in presets"
                  :key="p.title"
                  :value="p.title"
                >
                  {{ p.title }} · {{ p.width }} × {{ p.height }}
                </option>
              </select></label
            >
            <p
              v-if="preset"
              class="note"
            >
              Cropped from the center to fit without stretching.
            </p>
            <template v-if="id === 'resize' || id === 'crop'">
              <label
                v-if="id === 'crop'"
                class="wide"
                >Aspect ratio<select
                  v-model="aspect"
                  @change="reset"
                >
                  <option :value="0">Freeform</option>
                  <option :value="1">Square · 1:1</option>
                  <option :value="4 / 3">4:3</option>
                  <option :value="3 / 2">3:2</option>
                  <option :value="16 / 9">16:9</option>
                  <option :value="9 / 16">9:16</option>
                </select></label
              >
              <div class="fields">
                <label
                  >Width (px)<input
                    type="number"
                    min="1"
                    :value="bounds.width"
                    @input="dimension('width', $event)"
                    @change="dimension('width', $event)"
                /></label>
                <label
                  >Height (px)<input
                    type="number"
                    min="1"
                    :value="bounds.height"
                    @input="dimension('height', $event)"
                    @change="dimension('height', $event)"
                /></label>
              </div>
              <div
                v-if="id === 'crop'"
                class="fields"
              >
                <label
                  >Left (px)<input
                    type="number"
                    min="0"
                    :value="bounds.x"
                    @input="dimension('x', $event)"
                    @change="dimension('x', $event)"
                /></label>
                <label
                  >Top (px)<input
                    type="number"
                    min="0"
                    :value="bounds.y"
                    @input="dimension('y', $event)"
                    @change="dimension('y', $event)"
                /></label>
              </div>
              <template v-else>
                <label class="inline"
                  ><input
                    v-model="lock"
                    type="checkbox"
                    @change="lock && resize('width', bounds.width)"
                  />Keep aspect ratio</label
                >
                <label
                  >Scale (%)<input
                    type="number"
                    min="1"
                    max="1000"
                    :value="Math.round((100 * bounds.width) / w)"
                    @change="percentage"
                /></label>
              </template>
              <div class="row">
                <template v-if="id === 'resize'">
                  <button
                    v-for="n in [25, 50, 75]"
                    :key="n"
                    class="btn"
                    @click="scaleImage(n)"
                  >
                    {{ n }}%
                  </button>
                </template>
                <button
                  v-else
                  class="btn"
                  @click="centerCrop"
                >
                  Center crop
                </button>
                <button
                  class="btn"
                  @click="reset"
                >
                  Reset dimensions
                </button>
              </div>
            </template>
            <label :class="{ wide: format === 'png' }"
              >Output format<select v-model="format">
                <option
                  v-if="canWebp"
                  value="webp"
                >
                  WebP
                </option>
                <option value="avif">AVIF</option>
                <option
                  v-if="compare"
                  value="auto"
                >
                  Auto · smallest file
                </option>
                <option value="jpeg">JPG</option>
                <option value="png">PNG · lossless</option>
              </select></label
            >
            <label v-if="id === 'compress' && format !== 'png' && format !== 'auto'"
              >Compression
              <select v-model="mode">
                <option value="quality">Set quality</option>
                <option value="size">Target file size</option>
              </select>
            </label>
            <template v-if="budgeted">
              <label
                >Target size (KB)<input
                  v-model.number="target"
                  type="number"
                  min="1"
                  step="1"
              /></label>
              <p
                v-if="!error"
                class="note"
                role="status"
              >
                {{ resultQuality ? "Selected quality · " + resultQuality + "%" : "Finding a quality setting…" }}
              </p>
              <p
                v-if="output && output.size > target * 1024"
                class="error"
                role="status"
              >
                Target exceeded. Raise the limit or resize the image. The download is {{ readableSize(output.size) }}.
              </p>
            </template>
            <label
              v-else-if="format !== 'png'"
              :class="{ wide: id === 'compress' }"
              >Quality · {{ quality }}%<input
                v-model.number="quality"
                type="range"
                min="1"
                max="100"
            /></label>
            <p
              v-if="format === 'jpeg'"
              class="note"
            >
              Transparent areas become white.
            </p>
            <p
              v-else-if="format === 'png' && id === 'compress'"
              class="note"
            >
              PNG uses lossless encoding. Choose a lossy format to adjust quality.
            </p>
          </template>
          <div
            v-if="format === 'auto'"
            class="stack"
          >
            <p class="note">Smallest available export at this quality. JPG is skipped for transparent images.</p>
            <p
              v-if="!choices.length && !error"
              role="status"
              class="note"
            >
              Comparing formats…
            </p>
            <p
              v-for="(choice, i) in choices"
              :key="choice.type"
              class="row apart note"
            >
              <strong>{{ extension(choice).toUpperCase() }}{{ i === 0 ? " · smallest" : "" }}</strong
              >{{ readableSize(choice.size) }}
            </p>
          </div>
          <template v-if="id !== 'extract'">
            <div class="row">
              <button
                class="btn primary"
                :disabled="!output"
                @click="save"
              >
                <Download :size="16" />Download
                {{ id === "favicon" ? "ZIP" : output ? extension(output).toUpperCase() : format.toUpperCase() }}
              </button>
              <button
                v-if="output && (['image/avif', 'image/webp'].includes(output.type) || choices.length)"
                class="btn"
                @click="archive"
              >
                {{ choices.length ? "All formats ZIP" : "Save ZIP" }}
              </button>
            </div>
            <ImageHandoff
              v-if="id !== 'favicon'"
              :id="id"
              :blob="output"
            />
            <p
              v-if="output"
              class="note"
            >
              {{ readableSize(output.size)
              }}<template v-if="id !== 'favicon'">
                · {{ bounds.width }} × {{ bounds.height }} · {{ Math.abs(change) }}%
                {{ change < 0 ? "larger" : "smaller" }}</template
              >
            </p>
          </template>
        </div>
        <div class="stack">
          <ImageCompare
            v-if="compare"
            :key="source.src"
            :before="source.src"
            :after="preview || source.src"
            :left="'Original · ' + readableSize(file.size)"
            :right="output ? 'Result · ' + readableSize(output.size) : error ? 'Unavailable' : 'Processing…'"
          />
          <div
            v-else
            class="stage checkers"
          >
            <div
              v-if="id === 'crop'"
              ref="stage"
              class="crop-wrap"
              @pointermove="move"
              @lostpointercapture="drag = undefined"
            >
              <img
                :src="source.src"
                alt="Crop area"
                draggable="false"
              />
              <div
                class="selection"
                :style="{
                  left: (bounds.x / w) * 100 + '%',
                  top: (bounds.y / h) * 100 + '%',
                  width: (bounds.width / w) * 100 + '%',
                  height: (bounds.height / h) * 100 + '%',
                }"
                @pointerdown.prevent="startDrag"
              >
                <i />
              </div>
            </div>
            <img
              v-else
              :src="preview || source.src"
              alt="Image preview"
            />
          </div>
          <p
            v-if="id === 'crop'"
            class="note"
          >
            Drag the selection to move it. Drag the bottom-right corner to resize.
          </p>
        </div>
      </div>
      <template v-if="id === 'extract'">
        <PaletteStrip :colors="colors" />
        <PaletteExport :colors="colors" />
      </template>
    </template>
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
  .crop-wrap {
    position: relative;
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    touch-action: none;
    user-select: none;
  }
  .crop-wrap img {
    height: auto;
    width: auto;
    max-height: 54vh;
  }
  .selection {
    position: absolute;
    border: 2px solid #fff;
    box-shadow: 0 0 0 3000px #11122399;
    cursor: move;
    background:
      linear-gradient(
        90deg,
        transparent 33%,
        #fff9 33%,
        transparent 33.5%,
        transparent 66%,
        #fff9 66%,
        transparent 66.5%
      ),
      linear-gradient(transparent 33%, #fff9 33%, transparent 33.5%, transparent 66%, #fff9 66%, transparent 66.5%);
  }
  .selection i {
    display: block;
    position: absolute;
    right: -2px;
    bottom: -2px;
    background: #7146ff;
    width: 18px;
    height: 18px;
    cursor: nwse-resize;
    border: 2px solid white;
  }
  .file-details .note {
    flex: 1;
    min-width: 100px;
  }
</style>
