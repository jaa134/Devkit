<script setup lang="ts">
  import { Download, RefreshCw } from "@lucide/vue";
  import { convertData, formats, units, base64, type DataFormat } from "~~/lib/convert";
  import { message, download, readableSize } from "~~/lib/browser";

  const { id } = defineProps<{ id: string }>();

  const input = ref(
    id === "qr"
      ? "https://developer.mozilla.org/"
      : id === "file"
        ? '[\n  {"name": "Violet", "hex": "#7654F5"},\n  {"name": "Teal", "hex": "#22CCBB"}\n]'
        : "",
  );

  const decode = ref(false);
  const from = ref<DataFormat>("JSON");
  const to = ref<DataFormat>("CSV");
  const error = ref("");
  const output = ref("");
  const fileName = ref("");
  const amount = ref(5);
  const picture = ref("");
  const size = ref(512);
  const svg = ref("");
  const unit = ref("px");
  const font = ref(16);
  const parent = ref(16);
  const value = ref(24);
  const stamp = ref(String(Math.floor(Date.now() / 1000)));
  const milliseconds = ref(false);

  const date = computed(
    () => new Date(stamp.value.trim() ? Number(stamp.value) * (milliseconds.value ? 1 : 1000) : NaN),
  );

  const valid = computed(() => Number.isFinite(date.value.getTime()));

  const local = computed(() =>
    valid.value
      ? new Date(date.value.getTime() - date.value.getTimezoneOffset() * 60000).toISOString().slice(0, 23)
      : "",
  );

  function changeDate(e: Event) {
    const time = new Date((e.target as HTMLInputElement).value).getTime();
    stamp.value = Number.isFinite(time) ? String(time / (milliseconds.value ? 1 : 1000)) : "";
  }

  async function open(file: File) {
    error.value = "";

    if (id === "data") {
      fileName.value = file.name + " · " + readableSize(file.size);
      const reader = new FileReader();

      reader.onload = () => {
        output.value = String(reader.result);
      };

      reader.onerror = () => {
        error.value = "Could not read the file.";
      };

      reader.readAsDataURL(file);
      return;
    }

    try {
      const extension = file.name.split(".").at(-1)?.toUpperCase();
      const format = formats.find((name) => name === extension) || (extension === "YML" ? "YAML" : undefined);
      if (format) from.value = format;
      if (to.value === from.value) to.value = from.value === "JSON" ? "CSV" : "JSON";
      input.value = await file.text();
    } catch (e) {
      error.value = message(e);
    }
  }

  function generate() {
    output.value = Array.from({ length: amount.value }, () => crypto.randomUUID()).join("\n");
  }

  watch(
    [input, decode, from, to, amount, size, font, parent, value, unit],
    (_, __, cleanup) => {
      let stale = false;

      cleanup(() => {
        stale = true;
      });

      output.value = "";
      error.value = "";

      try {
        if (id === "uuid") {
          generate();
          return;
        }

        if (id === "units") {
          output.value = units(value.value, unit.value, font.value, parent.value).join("\n");
          return;
        }

        picture.value = "";
        svg.value = "";
        if (!input.value) return;
        if (id === "file") output.value = convertData(input.value, from.value, to.value);
        if (id === "base64") output.value = base64(input.value, decode.value);
        if (id === "url")
          output.value = decode.value ? decodeURIComponent(input.value) : encodeURIComponent(input.value);

        if (id === "qr") {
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
        }
      } catch (e) {
        error.value = message(e);
      }
    },
    { immediate: true },
  );

  useIncoming((files) => open(files[0]!));
</script>

<template>
  <div
    class="stack"
    :class="{ 'short-entry': id === 'url' }"
  >
    <template v-if="id === 'time'">
      <div class="fields">
        <label
          >Unix timestamp<input
            v-model="stamp"
            inputmode="decimal"
        /></label>
        <label
          >Unit<select v-model="milliseconds">
            <option :value="false">Seconds</option>
            <option :value="true">Milliseconds</option>
          </select></label
        >
        <label
          >Local date and time<input
            type="datetime-local"
            step=".001"
            :value="local"
            @change="changeDate"
        /></label>
      </div>
      <button
        class="btn"
        @click="stamp = String(milliseconds ? Date.now() : Math.floor(Date.now() / 1000))"
      >
        Use current time
      </button>
      <template v-if="valid">
        <OutputBox
          title="UTC · ISO 8601"
          :text="date.toISOString()"
          inline
        />
        <OutputBox
          title="Local time"
          :text="date.toString()"
          inline
        />
        <OutputBox
          title="Unix seconds"
          :text="String(date.getTime() / 1000)"
          inline
        />
      </template>
      <p
        v-else
        class="error"
      >
        Enter a valid timestamp.
      </p>
    </template>
    <template v-else-if="id === 'units'">
      <div class="fields">
        <label
          >Value<input
            v-model.number="value"
            type="number"
            step="any"
        /></label>
        <label
          >From<select v-model="unit">
            <option
              v-for="name in ['px', 'rem', 'em', 'pt']"
              :key="name"
            >
              {{ name }}
            </option>
          </select></label
        >
        <label
          >Root size (px)<input
            v-model.number="font"
            type="number"
            min="1"
        /></label>
        <label
          >Parent size (px)<input
            v-model.number="parent"
            type="number"
            min="1"
        /></label>
      </div>
      <div
        v-if="output"
        class="fields"
      >
        <div
          v-for="text in output.split('\n')"
          :key="text"
          class="stack metric"
        >
          <b>{{ text }}</b><CopyButton :text="text" />
        </div>
      </div>
    </template>
    <template v-else-if="id === 'qr'">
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
            </select></label
          >
          <div
            v-if="picture"
            class="row"
          >
            <a
              class="btn primary"
              :href="picture"
              download="qr-code.png"
              ><Download :size="16" />Download PNG</a
            ><button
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
    </template>
    <template v-else-if="id === 'data'">
      <FileDrop
        title="Choose a file"
        :hint="fileName"
        :compact="!!output"
        @file="open"
      />
      <OutputBox
        v-if="output"
        title="Data URL"
        :text="output"
        file="data-url.txt"
      />
    </template>
    <template v-else-if="id === 'uuid'">
      <label
        >UUIDs · {{ amount
        }}<input
          v-model.number="amount"
          type="range"
          min="1"
          max="100"
      /></label>
      <button
        class="btn primary"
        @click="generate"
      >
        <RefreshCw :size="16" />Generate new UUIDs
      </button>
      <OutputBox
        :text="output"
        file="uuids.txt"
      />
    </template>
    <template v-else>
      <template v-if="id === 'file'">
        <FileDrop
          title="Open JSON, CSV, TSV, or YAML"
          accept=".json,.csv,.tsv,.yml,.yaml"
          compact
          @file="open"
        />
        <div class="fields">
          <label
            >From<select v-model="from">
              <option
                v-for="name in formats"
                :key="name"
              >
                {{ name }}
              </option>
            </select></label
          >
          <label
            >To<select v-model="to">
              <option
                v-for="name in formats"
                :key="name"
              >
                {{ name }}
              </option>
            </select></label
          >
        </div>
        <p class="note">
          CSV and TSV use the first row as headers and read values as text. Spreadsheet formulas are escaped on export.
        </p>
      </template>
      <label v-else
        >Action<select v-model="decode">
          <option :value="false">Encode</option>
          <option :value="true">Decode</option>
        </select></label
      >
      <div class="twin">
        <EditorBox v-model="input" />
        <OutputBox
          :text="output"
          :file="id === 'file' ? 'converted.' + to.toLowerCase() : 'output.txt'"
        />
      </div>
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
