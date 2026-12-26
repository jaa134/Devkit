<script setup lang="ts">
  import type { ImageExport } from "../useImageExport";
  import { extension } from "~~/lib/images/canvas";
  import { readableSize } from "~~/lib/shared/files";

  const {
    settings,
    error,
    wideQuality = false,
  } = defineProps<{ settings: ImageExport; error: string; wideQuality?: boolean }>();

  const { format, quality, canWebp, compare, budgeted, choices } = toRefs(settings);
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
  <slot />
  <label
    v-if="!budgeted && format !== 'png'"
    :class="{ wide: wideQuality }"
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
  <slot name="lossless" />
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
