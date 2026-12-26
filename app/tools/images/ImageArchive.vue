<script setup lang="ts">
  import { bundle, batchName, type ExportFormat } from "~~/lib/images/media";
  import { download, message, readableSize } from "~~/lib/shared/files";

  const { id } = useToolPanel();
  const multiple = id !== "responsive";

  const pattern = ref("{name}-{n}"),
    renameOnly = ref(false);

  const files = shallowRef<File[]>([]);
  const archive = shallowRef<Awaited<ReturnType<typeof bundle>>>();
  const busy = ref(false);
  const error = ref("");
  const progress = ref(0);
  const format = ref<ExportFormat>("jpeg");
  const quality = ref(82);
  const size = ref(id === "sprite" ? 64 : 1600);
  const columns = ref(4);
  const list = ref("320, 640, 960, 1280, 1920");
  const webp = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp");
  let generation = 0;

  onUnmounted(() => {
    generation++;
  });

  function open(items: File[]) {
    generation++;
    error.value = "";
    archive.value = undefined;
    progress.value = 0;
    files.value = multiple ? items : items.slice(0, 1);
  }

  useIncoming(open);

  watch([size, format, quality, columns, list, pattern, renameOnly], () => {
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
        pattern.value,
        renameOnly.value,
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
    <MediaInput
      :files="files"
      :error="error"
      :multiple="multiple"
      :busy="busy"
      @select="open"
    />
    <div
      v-if="id === 'batch'"
      class="stack"
    >
      <div class="fields">
        <label
          >Filename pattern<input
            v-model="pattern"
            :disabled="busy"
          />
        </label>
        <label class="inline">
          <input
            v-model="renameOnly"
            type="checkbox"
            :disabled="busy"
          />Rename only · preserve original files</label
        >
      </div>
      <p class="note">
        Use {name} for the original stem, {n} for the index, or {nnn} for a padded number.
        <template v-if="files[0]">First name · {{ batchName(pattern, files[0], 0) }}</template>
      </p>
    </div>
    <div
      v-if="!renameOnly"
      class="fields"
    >
      <label v-if="id === 'responsive'"
        >Widths in pixels<input
          v-model="list"
          :disabled="busy"
        />
      </label>
      <label v-else
        >{{ id === "sprite" ? "Tile size (px)" : "Maximum width (px)"
        }}<input
          v-model.number="size"
          type="number"
          min="1"
          max="16384"
          :disabled="busy"
        />
      </label>
      <label v-if="id === 'sprite'"
        >Columns<input
          v-model.number="columns"
          :disabled="busy"
          type="number"
          min="1"
          max="100"
        />
      </label>
      <template v-else>
        <label
          >Format<select
            v-model="format"
            :disabled="busy"
          >
            <option value="avif">AVIF</option>
            <option
              v-if="id === 'batch'"
              value="auto"
            >
              Auto · smallest per image
            </option>
            <option value="jpeg">JPG</option>
            <option value="png">PNG</option>
            <option
              v-if="webp"
              value="webp"
            >
              WebP
            </option>
          </select>
        </label>
        <label v-if="format !== 'png'"
          >Quality · {{ quality }}%<input
            v-model.number="quality"
            type="range"
            min="1"
            max="100"
            :disabled="busy"
          />
        </label>
      </template>
    </div>
    <p
      v-if="!renameOnly"
      class="note"
    >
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
      <div
        tabindex="0"
        class="scroll"
      >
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
  </div>
</template>
