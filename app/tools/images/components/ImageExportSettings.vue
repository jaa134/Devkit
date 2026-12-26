<script setup lang="ts">
  import type { ImageExport } from "../useImageExport";
  import { extension } from "~~/lib/images/canvas";
  import { readableSize } from "~~/lib/shared/files";

  const { settings, error } = defineProps<{ settings: ImageExport; error: string }>();

  const { format, quality, canWebp, compare, mode, target, budgeted, resultQuality, choices, output, id } =
    toRefs(settings);
</script>

<template>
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
    </select>
  </label>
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
      />
    </label>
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
    />
  </label>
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
</template>
