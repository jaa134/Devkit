<script setup lang="ts">
  import { Download } from "@lucide/vue";
  import { download, message } from "~~/lib/shared/files";

  const input = useTextInput("https://developer.mozilla.org/");
  const error = ref("");
  const picture = ref("");
  const size = ref(512);
  const svg = ref("");

  watch(
    [input, size],
    (_, __, cleanup) => {
      let stale = false;

      cleanup(() => {
        stale = true;
      });

      error.value = "";
      picture.value = "";
      svg.value = "";
      if (!input.value) return;
      const text = input.value;
      const options = { width: size.value, margin: 4 };

      import("qrcode")
        .then(async ({ default: qr }) => {
          const png = await qr.toDataURL(text, options);
          const code = await qr.toString(text, { ...options, type: "svg" });

          if (!stale) {
            picture.value = png;
            svg.value = code;
          }
        })
        .catch((e) => {
          if (!stale) error.value = message(e);
        });
    },
    { immediate: true },
  );
</script>

<template>
  <div class="stack">
    <div class="twin">
      <div class="stack">
        <label
          >Text or URL<textarea
            v-model="input"
            class="qr-text"
            spellcheck="false"
          />
        </label>
        <label
          >Size<select v-model="size">
            <option
              v-for="n in [256, 512, 1024, 2048]"
              :key="n"
              :value="n"
            >
              {{ n }} pixels
            </option>
          </select>
        </label>
        <div
          v-if="picture"
          class="row"
        >
          <a
            class="btn primary"
            :href="picture"
            download="qr-code.png"
          >
            <Download :size="16" />Download PNG</a
          >
          <button
            class="btn"
            @click="download(svg, 'qr-code.svg', 'image/svg+xml')"
          >
            Download SVG
          </button>
        </div>
      </div>
      <div class="stage">
        <img
          v-if="picture"
          :src="picture"
          alt="Generated QR code"
        />
        <p v-else>Enter text to generate a QR code.</p>
      </div>
    </div>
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
  .bench .qr-text {
    min-height: 158px;
  }
  .stage img {
    max-width: min(100%, 320px);
  }
  a {
    text-decoration: none;
  }
  @container bench (max-width:680px) {
    .bench textarea.qr-text {
      min-height: 90px;
    }
  }
</style>
