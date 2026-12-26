<script setup lang="ts">
  import { Cron } from "croner";
  import cronstrue from "cronstrue";
  import { parseAgent } from "~~/lib/web";
  import { safePreview } from "~~/lib/code";
  import { message } from "~~/lib/browser";
  import { Trash2 } from "@lucide/vue";

  const { id } = defineProps<{ id: string }>();

  const input = ref(
    id === "agent"
      ? navigator.userAgent
      : id === "parseurl"
        ? "https://example.org/products?color=violet&size=m#details"
        : id === "viewport"
          ? '<style>\n .grid{display:grid;gap:12px;grid-template-columns:repeat(2,1fr)}\n article{background:#333049;padding:18px;border-radius:8px}\n @media(max-width:540px){.grid{grid-template-columns:1fr}}\n</style>\n<h2>Responsive layout</h2>\n<div class="grid"><article>First column</article><article>Second column</article></div>'
          : "",
  );

  const width = ref(390);
  const height = ref(650);
  const zoom = ref(100);
  const query = ref("");
  const limit = ref(80);
  const reference = shallowRef<string[][]>([]);
  const version = ref("");

  const columns = computed(() =>
    id === "http"
      ? ["Code", "Status"]
      : id === "mime"
        ? ["MIME type", "Extensions", "Character set"]
        : ["Feature", "Chrome", "Firefox", "Safari", "iOS", "Edge"],
  );

  const results = computed(() => {
    const words = query.value.toLowerCase().split(/\s+/);
    return reference.value.filter((row) => words.every((word) => row.join(" ").toLowerCase().includes(word)));
  });

  watch(query, () => (limit.value = 80));
  const refError = ref("");

  const url = computed(() => {
    try {
      return new URL(input.value);
    } catch {
      return null;
    }
  });

  const pairs = ref<[string, string][]>([]);
  const source = ref("");

  function readUrl() {
    pairs.value = url.value ? [...url.value.searchParams.entries()] : [];
    source.value = input.value;
  }

  watch(input, readUrl, { immediate: true, flush: "sync" });

  const edited = computed(() => {
    if (!url.value) return "";
    const u = new URL(source.value);
    u.search = new URLSearchParams(pairs.value).toString();
    return u.href;
  });

  const fields = ref(["0", "9", "*", "*", "1-5"]);
  const expression = computed(() => fields.value.map((s) => s.trim()).join(" "));

  const schedule = computed(() => {
    try {
      if (fields.value.some((f) => !f.trim() || /\s/.test(f.trim()))) throw Error("Enter one value per cron field.");
      const job = new Cron(expression.value, { paused: true, timezone: "UTC" });

      return {
        label: cronstrue.toString(expression.value, { use24HourTimeFormat: true }),
        times: job.nextRuns(5).map((d) => d.toUTCString()),
      };
    } catch (e) {
      return { error: message(e) };
    }
  });

  const inspected = ref<Record<string, string>>({});

  function readDevice() {
    inspected.value = {
      Screen: screen.width + " × " + screen.height,
      Viewport: innerWidth + " × " + innerHeight,
      "Device pixel ratio": String(devicePixelRatio),
      Language: navigator.language,
      "Time zone": Intl.DateTimeFormat().resolvedOptions().timeZone,
      "Color depth": screen.colorDepth + " bits",
      "Touch points": String(navigator.maxTouchPoints),
      Orientation: matchMedia("(orientation: landscape)").matches ? "Landscape" : "Portrait",
      "Reduced motion": matchMedia("(prefers-reduced-motion: reduce)").matches ? "Yes" : "No",
      "Preferred theme": matchMedia("(prefers-color-scheme: dark)").matches ? "Dark" : "Light",
      Pointer: matchMedia("(pointer: coarse)").matches ? "Coarse" : "Fine or unavailable",
    };
  }

  const events = ref<string[]>([]);

  function inspect(e: KeyboardEvent) {
    if (e.key !== "Tab") e.preventDefault();
    e.stopPropagation();
    const modifiers = ["Alt", "Control", "Shift", "Meta"].filter((k) => e.getModifierState(k)).join(" + ") || "None";

    inspected.value = {
      Key: JSON.stringify(e.key),
      Code: e.code,
      Location: String(e.location),
      Modifiers: modifiers,
      Repeat: String(e.repeat),
      Event: e.type,
    };

    events.value = [e.type + " · " + e.code + " · " + modifiers, ...events.value].slice(0, 12);
  }

  onMounted(async () => {
    if (id === "device") {
      readDevice();
      window.addEventListener("resize", readDevice);
    }

    try {
      if (id === "http") {
        const { default: codes } = await import("~~/lib/status.json");
        reference.value = Object.entries(codes);
      }

      if (id === "mime") {
        const { default: mime } = await import("mime-db");

        reference.value = Object.entries(mime).map(([key, data]) => [
          key,
          data.extensions?.map((x) => "." + x).join(", ") || "—",
          data.charset || "—",
        ]);
      }

      if (id === "support") {
        const { default: data } = await import("~~/lib/support.json");
        reference.value = data.rows;
        version.value = data.version;
      }
    } catch (e) {
      refError.value = message(e);
    }
  });

  onUnmounted(() => window.removeEventListener("resize", readDevice));
  useIncoming(async (files) => (input.value = await files[0]!.text()));
</script>

<template>
  <div
    v-if="['http', 'support', 'mime'].includes(id)"
    class="stack"
  >
    <label
      >Search {{ id === "http" ? "response codes" : id === "mime" ? "extensions and media types" : "features" }} ·
      {{ results.length.toLocaleString() }} results<input
        v-model="query"
        type="search"
        :placeholder="
          id === 'http' ? '404, redirect…' : id === 'mime' ? '.webp, font, json…' : 'grid, webp, clipboard, Array.map…'
        "
    /></label>
    <p
      v-if="id === 'support'"
      class="note"
    >
      MDN browser compatibility data {{ version }}. Values indicate first supported versions. * indicates a condition or
      partial support. Select a feature for full details on MDN.
    </p>
    <p
      v-if="refError"
      class="error"
    >
      {{ refError }}
    </p>
    <div
      tabindex="0"
      class="scroll"
    >
      <table>
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col"
            >
              {{ col }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in results.slice(0, limit)"
            :key="row[0]"
          >
            <td v-if="id === 'support'">
              <a
                :href="row[1]"
                target="_blank"
                rel="noreferrer"
                >{{ row[0] }}</a
              >
            </td>
            <td
              v-for="(item, j) in row.slice(id === 'support' ? 2 : 0)"
              :key="j"
              :class="{ tag: !j && id !== 'support' }"
            >
              {{ item }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <button
      v-if="results.length > limit"
      class="btn"
      @click="limit += 100"
    >
      Show next 100
    </button>
  </div>
  <div
    v-else-if="id === 'viewport'"
    class="stack"
  >
    <div class="row">
      <button
        v-for="size in [
          [375, 667],
          [390, 844],
          [768, 1024],
          [1280, 800],
          [1440, 900],
        ]"
        :key="size[0]"
        class="btn"
        @click="
          width = size[0]!;
          height = size[1]!;
        "
      >
        {{ size[0] }} × {{ size[1] }}
      </button>
      <button
        class="btn"
        @click="[width, height] = [height, width]"
      >
        Rotate
      </button>
    </div>
    <div class="fields viewport-size">
      <label
        >Width (px)<input
          v-model.number="width"
          type="number"
          min="120"
          max="4096"
      /></label>
      <label
        >Height (px)<input
          v-model.number="height"
          type="number"
          min="120"
          max="4096"
      /></label>
      <label
        >Zoom · {{ zoom }}%<input
          v-model.number="zoom"
          type="range"
          min="20"
          max="100"
          step="5"
      /></label>
    </div>
    <div class="split viewport">
      <div class="stack">
        <EditorBox
          v-model="input"
          title="HTML and CSS"
          accept=".html,.htm"
        />
        <p class="note">Static local HTML only. Scripts and remote assets are disabled.</p>
      </div>
      <div
        tabindex="0"
        class="scroll checkers"
      >
        <div
          :style="{
            width: (Math.min(4096, Math.max(120, width)) * zoom) / 100 + 'px',
            height: (Math.min(4096, Math.max(120, height)) * zoom) / 100 + 'px',
            overflow: 'hidden',
          }"
        >
          <iframe
            title="Responsive preview"
            sandbox=""
            :srcdoc="safePreview(input)"
            :width="Math.min(4096, Math.max(120, width))"
            :height="Math.min(4096, Math.max(120, height))"
            :style="{ transform: 'scale(' + zoom / 100 + ')' }"
          />
        </div>
      </div>
    </div>
  </div>
  <div
    v-else-if="id === 'cron'"
    class="stack"
  >
    <div class="fields">
      <label
        v-for="(field, i) in ['Minute', 'Hour', 'Day of month', 'Month', 'Day of week']"
        :key="field"
        >{{ field
        }}<input
          v-model="fields[i]"
          spellcheck="false"
      /></label>
    </div>
    <div class="row">
      <button
        v-for="preset in ['*/15 * * * *', '0 9 * * 1-5', '0 0 1 * *']"
        :key="preset"
        class="btn"
        @click="fields = preset.split(' ')"
      >
        {{ preset }}
      </button>
    </div>
    <OutputBox
      title="Cron · UTC"
      :text="expression"
      inline
    />
    <p
      v-if="schedule.error"
      class="error"
    >
      {{ schedule.error }}
    </p>
    <template v-else
      ><strong>{{ schedule.label }} · UTC</strong>
      <p class="note">Next five runs</p>
      <code
        v-for="d in schedule.times"
        :key="d"
        >{{ d }}</code
      ></template
    >
  </div>
  <div
    v-else-if="id === 'parseurl'"
    class="stack"
  >
    <label
      >URL<input
        v-model="input"
        type="url"
    /></label>
    <template v-if="url">
      <div class="fields">
        <div
          v-for="(v, k) in { Protocol: url.protocol, Host: url.host, Path: url.pathname, Fragment: url.hash }"
          :key="k"
          class="metric"
        >
          <strong>{{ k }}</strong>
          <p>{{ v || "—" }}</p>
        </div>
      </div>
      <strong>Parameters</strong>
      <div
        v-for="(pair, i) in pairs"
        :key="i"
        class="param"
      >
        <input
          v-model="pair[0]"
          :aria-label="'Parameter ' + (i + 1)"
        /><input
          v-model="pair[1]"
          :aria-label="'Value ' + (i + 1)"
        />
        <button
          class="icon-button"
          aria-label="Remove parameter"
          @click="pairs.splice(i, 1)"
        >
          <Trash2 :size="15" />
        </button>
      </div>
      <button
        class="btn"
        @click="pairs.push(['', ''])"
      >
        Add parameter
      </button>
      <OutputBox
        :text="edited"
        title="Edited URL"
        inline
      />
    </template>
    <p
      v-else
      class="error"
    >
      Enter a complete URL including its scheme.
    </p>
  </div>
  <div
    v-else
    class="stack"
  >
    <template v-if="id === 'keyboard'">
      <button
        class="key-listener"
        @keydown="inspect"
        @keyup="inspect"
      >
        Focus here and press a key
      </button>
      <p class="note">Tab moves focus. Some system shortcuts are reserved by your browser.</p>
    </template>
    <template v-if="id === 'agent'"
      ><label
        >User agent<textarea
          v-model="input"
          class="tiny"
        />
      </label>
      <p class="note">User agents may omit or approximate version and device information.</p></template
    >
    <div class="fields">
      <div
        v-for="(text, name) in id === 'agent' ? parseAgent(input) : inspected"
        :key="name"
        class="metric"
      >
        <strong>{{ name }}</strong>
        <p>{{ text }}</p>
      </div>
    </div>
    <CopyButton
      v-if="id !== 'keyboard'"
      :text="JSON.stringify(id === 'agent' ? parseAgent(input) : inspected, null, 2)"
    />
    <button
      v-if="id === 'device'"
      class="btn"
      @click="readDevice"
    >
      Refresh
    </button>
    <code
      v-for="(line, i) in events"
      :key="i"
      >{{ line }}</code
    >
  </div>
</template>

<style scoped>
  a {
    color: var(--accent);
    text-underline-offset: 3px;
  }
  iframe {
    transform-origin: 0 0;
    display: block;
    border: 0;
  }
  .viewport .scroll {
    height: 55vh;
    overflow: auto;
  }
  .key-listener {
    min-height: 86px;
    justify-content: center;
    border: 1px dashed var(--focus);
    background: var(--tint);
    border-radius: 8px;
  }
  .metric p {
    font-size: 15px;
    color: var(--text);
    margin-top: 5px;
  }
  .param {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) 32px;
    gap: 6px;
  }
  @container bench (max-width:680px) {
    .bench .fields.viewport-size {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
    .viewport-size label {
      font-size: 12px;
    }
    .viewport .scroll {
      height: clamp(220px, 36vh, 330px);
      border-radius: 8px;
    }
  }
</style>
